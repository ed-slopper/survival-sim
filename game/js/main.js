import * as THREE from "three";
import { newWorld, discover, timeLabel, isDaylight, reachableIds, addLog, wornIds, childrenOf, storageOf, outermost, distToPlayer, carriedIds } from "./world.js";
import { applyProposal, advanceTime, pickUp, drop, aiContext, abilities, overallHealth, spawnShip, spawnDebris, migrateWorld, quickAction, directMove, swapItems, loadInfo, whereText, wearSlotFor, gearEffects, EFFECT_KEYS } from "./sim.js";
import { propose, devPropose, getStatus, setModel, modelName, looksEmpty, LOOK_ONLY, aiSettings, lastCall, aiAbort, kevJudge, kevState, setKev, warmUp, classifyMade, planShot } from "./ai.js";
import { loadEmojiIndex } from "./emoji.js";
import { iconFor, imageStatus, imagePause, regenIcon, undoIcon, resetImages, bgModel, imageBusy } from "./imagegen.js";
import { audio, ambience, music, sfx, setIslandMix } from "./sound.js";
import { speak as sayLine, setVoiceEngine, voiceEngine, onVoiceStatus, configureVoice } from "./voice.js";
import { newDesertWorld, DesertView, desertStep, heightAt, initDesertMap, openDesertMap, closeDesertMap, desertMapOpen, drawDesertMap, roadDistance, spriteKeysFor, featuresNear, materializeAt, setBiome } from "./desert.js";
import { units, setUnits, mass as fmtMass, kg as fmtKg, dist as fmtDist, temp as fmtTemp, tempDelta, imperialText as U } from "./units.js";
// Which situation this page is: the sea (index.html) or the desert (desert.html). Same rules, same referee.
const ISLAND = document.body.dataset.scenario === "island"; // the deserted island runs on the desert engine
const DESERT = document.body.dataset.scenario === "desert" || ISLAND;
if (ISLAND) setBiome("island");
const wadeMsg = {};
const SCEN = ISLAND ? "island" : DESERT ? "desert" : "sea";
const SAVE_KEY = ISLAND ? "island_save" : DESERT ? "desert_save" : "adrift_save";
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

let lightMode = false; // while the AI or image model has the graphics card, draw at lower resolution so the game stays smooth
const pixelRatio = () => Math.min(devicePixelRatio, 1.5, Math.max(0.75, Math.sqrt(2.4e6 / (innerWidth * innerHeight)))) * (lightMode ? 0.6 : 1);
function resize() { renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();
if (ISLAND) { // a light colour grade and a soft vignette: warm, saturated, like a holiday photo
  $("view").style.filter = "saturate(1.12) contrast(1.04) brightness(1.02)";
  const v = document.createElement("div"); v.id = "vignette"; $("view").after(v);
}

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

function sizeFor(e) { return e.size_m ? Math.min(40, Math.max(0.12, e.size_m)) : Math.min(0.9, Math.max(0.18, Math.cbrt(e.mass_g) * 0.04)); }

function syncScene() {
  pickables.length = 0;
  const seen = new Set();
  for (const e of Object.values(world.entities)) {
    if (!(e.place.kind === "boat" || e.place.kind === "ocean") || e.id === "bench_01" || e.id === "ground_sand") continue;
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
canvas.addEventListener("click", () => { if (invOpen()) return; /* dropping something off the inventory keeps your cursor */ if (!typing() && document.pointerLockElement !== canvas) { goFullscreen(); canvas.requestPointerLock(); } startSound(); });
// Like Minecraft: left click picks up (or scoops); HOLD right click to eat / drink, so a stray click never eats anything
const jump = { y: 0, v: 0 }, run = { on: false, lastW: 0 };
let useHold = null;
// what holding right click would eat / drink: what you hold, else what you look at
function consumeUse() {
  let use = heldAction();
  if (use?.a.kind === "fill") use = null;
  const t = target && world.entities[target];
  if (!use && t && reachableIds(world).has(t.id)) { const a = quickAction(world, t); if (a && a.kind !== "fill") use = { hand: null, e: t, a }; }
  return use;
}
canvas.addEventListener("mousedown", ev => {
  if (document.pointerLockElement !== canvas) return;
  if (ev.button === 0) interact(false);
  if (ev.button === 2 && !useHold && !busy) {
    // like a block game: the eating / drinking plays while you hold; let go early and nothing is eaten
    const lt = target && world.entities[target];
    if (cyclable(lt) && learnedList(lt).length) { cycleLearned(lt); return; } // things you know how to do to it: right click picks the next one (then "new prompt…")
    const use = consumeUse();
    if (!use) { if (cyclable(lt)) cycleLearned(lt); return; } // nothing known yet: right click offers "new prompt…"
    const kind = use.a.kind === "drink" ? "drink" : "eat", dur = kind === "drink" ? 1.6 : 1.3;
    playUseAnim(use.hand || "right", kind);
    useHold = setTimeout(() => { useHold = null; interact(true, use); }, dur * 1000);
  }
});
function endUseHold() { if (!useHold) return; clearTimeout(useHold); useHold = null; if (useAnim) useAnim.dur = Math.min(useAnim.dur, useAnim.t + 0.2); } // stopped early: lower the hand, eat nothing
addEventListener("mouseup", ev => { if (ev.button === 2) endUseHold(); });
canvas.addEventListener("contextmenu", ev => ev.preventDefault());
// tabbing out / losing the mouse must not leave a key "held" (walking forever)
const releaseKeys = () => { for (const k in keys) keys[k] = false; run.latched = false; endUseHold(); };
addEventListener("blur", releaseKeys);
document.addEventListener("visibilitychange", releaseKeys);
document.addEventListener("pointerlockchange", () => { if (document.pointerLockElement !== canvas) releaseKeys(); });
const lockMouse = () => { if (!typing()) try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} };
document.addEventListener("mousemove", ev => {
  if (document.pointerLockElement !== canvas) return;
  yaw -= ev.movementX * 0.0022; pitch -= ev.movementY * 0.0022;
  pitch = Math.max(-1.45, Math.min(1.45, pitch));
});
const typing = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
addEventListener("keydown", ev => {
  if (ev.code === "Backquote") { ev.preventDefault(); toggleDev(); return; }
  if (ev.code === "F3") { ev.preventDefault(); toggleCoords(); return; }
  if (ev.code === "F4") { ev.preventDefault(); toggleDebug(); return; }
  if (DESERT && ev.key === "Escape" && desertMapOpen()) { closeDesertMap(); return; }
  if (invOpen()) { if (["Escape", "KeyE", "KeyI", "Tab"].includes(ev.code)) { ev.preventDefault(); closeInv(); } return; }
  if (typing() || devOpen()) { if (ev.key === "Escape") { if (devOpen()) toggleDev(); else closeChat(true); } return; }
  keys[ev.code] = true;
  if (ev.code === "KeyT" || ev.code === "Enter") { ev.preventDefault(); openChat(); }
  if (ev.code === "Slash") { ev.preventDefault(); openChat(); }
  if (ev.code === "KeyE") openInv(); // like Minecraft: E is the inventory, left click picks up
  if (ev.code === "KeyW" && !ev.repeat) { const now = performance.now(); run.on = now - run.lastW < 300; run.lastW = now; }
  // Ctrl: start sprinting forward (like a block game); it keeps going until you let go of W (or press S / Ctrl again)
  if ((ev.code === "ControlLeft" || ev.code === "ControlRight") && !ev.repeat && !invOpen() && !(DESERT && desertMapOpen())) run.latched = !run.latched;
  if (ev.code === "KeyS") run.latched = false;
  if (ev.code === "KeyF") swapHands();
  if (ev.code === "Space" && !ev.repeat) { ev.preventDefault(); if (jump.y === 0 && !world.player.posture?.match(/sitting|floor/)) jump.v = 3.6 * Math.max(0.4, loadCache.v?.speed ?? 1) * Math.sqrt(loadCache.g?.jump ?? 1); }
  // R does nothing (it used to strike; left click does that now)
  if (ev.code === "KeyI" || ev.code === "Tab") { ev.preventDefault(); openInv(); }
  if (ev.code === "KeyQ") say("sys", drop(world, world.player.hands.left ? "left" : "right"), true); // left hand first, then right
  if (ev.code === "KeyG") say("sys", drop(world, "right"), true);
  if (ev.code === "KeyH") say("sys", drop(world, "left"), true);
  if (ev.code === "KeyV" && !ev.repeat) startVoice();
  if (ev.code === "KeyC") toggleSit();
  if (ev.code === "KeyM" && DESERT) { desertMapOpen() ? closeDesertMap() : openDesertMap(); }
});
addEventListener("keyup", ev => { keys[ev.code] = false; if (ev.code === "KeyW") run.latched = false; /* letting go of W ends the sprint */ if (ev.code === "KeyV") stopVoice(); });

let target = null;
const ray = new THREE.Raycaster();
let targetPoint = null; // where the crosshair meets the thing you look at (the cracks go there)
function updateTarget() {
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  ray.far = 3;
  const hit = ray.intersectObjects(pickables, false)[0];
  target = hit ? hit.object.userData.id : null; targetPoint = hit ? hit.point.clone() : null;
  const e = target && world.entities[target];
  if (!e) { const u = heldAction(); $("target").textContent = u ? `${u.a.kind === "fill" ? "Left click" : "Hold right click"}: ${u.a.label}` : ""; $("targetDesc").textContent = ""; return; }
  // having it in your crosshair (and reading its name) is how you get to know a thing: map label + discovered list
  if (e.feature && !world.env.identified?.[e.feature]) { (world.env.identified ||= {})[e.feature] = 1; persist(); }
  if (!world.discovered[e.name] && e.id !== "ground_sand") { discover(world, e, "seen"); wantIcon(e); persist(); }
  const can = reachableIds(world).has(e.id);
  const qa = can && quickAction(world, e), u = heldAction();
  const known = can && learnedFor(e), hints = [];
  const held = toolItem(), swingable = can && held && (e.fixed || e.immovable) && e.id !== "ground_sand";
  if (can && known?.newPrompt) hints.push(`Left click: type something new to do to it · Right click: next (${known.idx + 1}/${known.count})`);
  else if (can && known) hints.push(`Hold left click: ${known.label} (known, ${known.seconds}s${known.wear ? `, wears it ${known.wear}%` : ""}) · Right click: next (${known.idx + 1}/${known.count})`);
  else if (swingable) hints.push(`Left click: use the ${held.name} on the ${e.name}`);
  else if (can && (e.fixed || e.immovable) && e.id !== "ground_sand") hints.push("Right click: type something to do to it");
  else if (can && !e.fixed && !e.immovable) hints.push("Left click: pick up");
  const use = u || (qa && { a: qa });
  if (can && use && !(known && use.a.kind !== "fill")) hints.push(`${use.a.kind === "fill" ? "Left click" : "Hold right click"}: ${use.a.label}`);
  $("target").textContent = `${e.emoji} ${e.name}${!can ? "  ·  out of reach" : hints.map(h => "  ·  " + h).join("")}`;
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
// R: hit what you're looking at with what's in your right hand (or your fist); the AI judges what happens
function strike() {
  if (busy || !world.player.alive) return;
  const t = target && world.entities[target];
  if (!t) { say("sys", "Look at something to hit it."); return; }
  if (!reachableIds(world).has(t.id)) { say("sys", `The ${t.name} is out of reach.`); return; }
  const r = toolItem();
  submit(useText("hit", r, t));
}
// A known swing plays out while you hold the left button (like eating); let go early and nothing happens
let swingHold = null;
function startSwing(k) {
  if (swingHold || busy) return;
  const t = world.entities[target], tool = k.heldId && world.entities[k.heldId], preset = t && replayFor(k, t);
  if (!preset) { submit(k.text, null, k.label); return; } // something it needs isn't here any more: ask the AI
  playUseAnim(k.hand || toolHand(), k.verb === "throw" ? "throw" : "swing", k.seconds); startCracks(k.seconds);
  swingHold = setTimeout(async () => { swingHold = null; stopCracks(); await submit(k.text, preset, k.label); if (lastSubmitOk && tool) wearTool(tool.id, k.wear); }, k.seconds * 1000);
}
function endSwingHold() { if (!swingHold) return; clearTimeout(swingHold); swingHold = null; stopCracks(); if (useAnim) useAnim.dur = Math.min(useAnim.dur, useAnim.t + 0.2); }
addEventListener("mouseup", ev => { if (ev.button === 0) endSwingHold(); });
// F: swap what is in your left and right hands
function swapHands() {
  const h = world.player.hands, L = h.left, R = h.right;
  if (!L && !R) return;
  if (L) world.entities[L].place = { kind: "hand", hand: "right" };
  if (R) world.entities[R].place = { kind: "hand", hand: "left" };
  h.left = R; h.right = L; world.version++; persist();
}
// consume = true: held right click (eat / drink). false: left click (pick up, scoop / fill).
// Holding a bow, gun, sling…: left click fires it where you look (the shot plan is remembered after the first time)
const LAUNCHER = /\b(bow|crossbow|gun|rifle|pistol|revolver|shotgun|musket|sling|slingshot|catapult|blowgun|blowpipe|harpoon|speargun|spear gun|flare gun|atlatl)\b/i;
const AMMO = /\b(arrow|bolt|bullet|round|cartridge|shell|pellet|stone|rock|pebble|dart|harpoon|spear|flare)s?\b/i;
function launcherHeld() {
  for (const h of ["right", "left"]) { const e = world.entities[world.player.hands[h]]; if (e && LAUNCHER.test(e.name) && !/\b(bowl|elbow|rainbow)\b/i.test(e.name)) return { e, h }; }
  return null;
}
function fireHeld(L) {
  const other = world.entities[world.player.hands[L.h === "right" ? "left" : "right"]];
  const ammo = other && AMMO.test(other.name) ? other : carriedIds(world).map(i => world.entities[i]).find(e => e && e.id !== L.e.id && AMMO.test(e.name));
  submit(ammo ? `shoot the ${ammo.name} with the ${L.e.name}` : `fire the ${L.e.name}`);
}
function interact(consume, held = null) {
  if (busy || !world.player.alive || world.player.rescued) return;
  const t = target && world.entities[target];
  let use = null;
  if (consume && held) use = held; // the animation already played while the button was held
  else if (consume) {
    use = heldAction();
    if (use?.a.kind === "fill") use = null;
    if (!use && t && reachableIds(world).has(t.id)) { const a = quickAction(world, t); if (a && a.kind !== "fill") use = { hand: null, e: t, a }; }
  } else {
    { const L = launcherHeld(); if (L) { fireHeld(L); return; } } // a ranged weapon in hand: left click shoots
    const fill = heldAction();
    if (fill?.a.kind === "fill") use = fill;
    else if (t && reachableIds(world).has(t.id) && learnedFor(t)) { const k = learnedFor(t); if (k.newPrompt) askUse(t); else startSwing(k); return; } // a known swing: hold for its time, then it happens
    else if (t && reachableIds(world).has(t.id) && (t.fixed || t.immovable) && t.id !== "ground_sand" && toolItem()) { askUse(t); return; } // first time: the AI works out what happens
    else if (t && reachableIds(world).has(t.id) && !t.fixed) { if (world.player.hands.left && world.player.hands.right && !t.fixed) { const before = placesOf([t.id]), m = wearIfFree(t.id) || stowAway(t.id); say("sys", m || "Both hands are full and your pockets have no room for it.", true); if (m) { logHandMove([t.id], before); syncScene(); } return; } // hands full: next pocket with room
      say("sys", pickUp(world, t.id), true); return; }
  }
  if (!use) return;
  const res = applyProposal(world, structuredClone(use.a.proposal), use.a.label);
  for (const line of res.lines) addLog(world, "ai", line);
  for (const line of res.events || []) addLog(world, "world", line);
  if (res.changes?.length) addLog(world, "chg", res.changes.join("   ·   "));
  if (res.ok && use.a.kind !== "fill" && !held) playUseAnim(use.hand || "right", use.a.kind === "drink" ? "drink" : "eat");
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
// Chat like a block game: new lines pop up above the bar and fade after ~10 s. T (or ☰) opens the whole history.
const logSeen = new WeakMap(); let logBoot = true, logPinned = false, logTimer = null;
const chatOpen = () => logPinned || document.activeElement === $("cmdInput");
function renderLog() {
  const el = $("log"), now = performance.now(), open = chatOpen();
  el.classList.toggle("open", open);
  let next = Infinity;
  el.innerHTML = world.log.slice(-60).map((l, i, all) => {
    if (!logSeen.has(l)) logSeen.set(l, logBoot && i < all.length - 2 ? -1e9 : now); // on load, show only the last lines
    const age = now - logSeen.get(l), fresh = age < 10000;
    if (fresh) next = Math.min(next, 10000 - age);
    return `<div class="line ${l.who}${fresh ? " fresh" : ""}"${l.who === "you" ? ` data-text="${escapeHtml(l.text)}" title="Click to type this again"` : ""} style="animation-delay:-${Math.round(Math.min(age, 10000))}ms"><span class="t">${timeLabel(l.t).split(", ")[1]}</span>${l.who === "you" ? "▶ " : ""}${escapeHtml(l.who === "you" ? l.text : U(l.text))}</div>`;
  }).join("") + (busy ? `<div class="line thinking fresh">…considering whether that's possible</div>` : "");
  logBoot = false;
  el.scrollTop = el.scrollHeight;
  clearTimeout(logTimer); if (next < Infinity) logTimer = setTimeout(renderLog, next + 50);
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

// ------------------------------------------------------------------ instant answers for repeated commands
// Same words + same things in your hands + the same kinds of things to use = reuse the AI's earlier answer (no model call).
// Ids are stored as names and matched to what's here now: hands first, then what you look at, then the nearest one in reach.
const AI_CACHE_KEY = `adrift_cache2_${SCEN}`; // v2: old caches could hold "search the cabin" answers
const aiCache = (() => { try { return JSON.parse(localStorage.getItem(AI_CACHE_KEY)) || {}; } catch { return {}; } })();
const cacheKey = text => [norm(text), ...(isUseText(text) ? ["right"] : ["left", "right"]).map(h => norm(world.entities[world.player.hands[h]]?.name))].join("|"); // a learned hit / throw only cares about the right hand
function idsIn(o, out = new Set()) {
  if (typeof o === "string") { if (world.entities[o]) out.add(o); }
  else if (Array.isArray(o)) o.forEach(x => idsIn(x, out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (!["name", "desc", "narration", "reason", "emoji"].includes(k)) idsIn(v, out);
  return out;
}
function swapIds(o, map) {
  if (typeof o === "string") return map[o] ?? o;
  if (Array.isArray(o)) return o.map(x => swapIds(x, map));
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ["name", "desc", "narration", "reason", "emoji"].includes(k) ? v : swapIds(v, map)]));
  return o;
}
// Never reuse an answer that FOUND things: searching a cabin once can turn up a can of beans, searching it again must not
// make another one. Only answers where every new thing is visibly made out of its sources are safe to repeat
// (a chip off a boulder is granite from granite; beans "from" a cabin are not).
const SEARCH_WORDS = /\b(search|inspect|look|check|examine|explore|rummage|loot|scavenge|find|dig through|go through|open)\b/i;
function safeToRepeat(text, p, snap = null) {
  if (SEARCH_WORDS.test(text) || (p.verdict !== "success" && p.verdict !== "partial")) return false;
  for (const c of p.create || []) {
    const srcs = (c.from || []).map(id => world.entities[id] || (snap?.id === id ? snap : null)).filter(Boolean);
    if (!srcs.length) return false;
    const mats = new Set(srcs.flatMap(s => (s.materials || []).map(norm))), made = (c.materials || []).map(norm);
    if (!made.some(m => mats.has(m) || [...mats].some(s => s.includes(m) || m.includes(s)))) return false;
    if (srcs.some(s => s.loot || s.feature && /cabin|shack|car|wreck|trailer|pack|trash|chest|box|crate|bag/i.test(s.name))) return false;
  }
  return true;
}
function cacheStore(text, proposal) {
  const names = {}; for (const id of idsIn(proposal)) names[id] = world.entities[id].name;
  aiCache[cacheKey(text)] = { proposal, names, at: Date.now() };
  const keys = Object.keys(aiCache); if (keys.length > 300) for (const k of keys.sort((a, b) => aiCache[a].at - aiCache[b].at).slice(0, keys.length - 300)) delete aiCache[k];
  try { localStorage.setItem(AI_CACHE_KEY, JSON.stringify(aiCache)); } catch {}
}
function cacheLookup(text) { const hit = aiCache[cacheKey(text)]; return hit ? remapHit(hit) : null; }
// rewrite a stored answer's ids for what is here now; "forced" pins some (the tool, the target)
function remapHit(hit, forced = {}) {
  const map = { ...forced }, used = new Set(Object.values(forced));
  const reach = reachableIds(world), here = [world.player.hands.right, world.player.hands.left, target, ...reach].filter(Boolean);
  const p0 = world.player.pos, dist = id => { const e = world.entities[id], q = e?.place?.pos; return q ? Math.hypot(q[0] - p0[0], q[2] - p0[2]) : 0; };

  for (const [oldId, name] of Object.entries(hit.names)) {
    if (map[oldId]) continue;
    if (oldId === "ground_sand" || oldId === "ocean") { map[oldId] = oldId; continue; }
    const cand = [...new Set(here)].filter(id => !used.has(id) && world.entities[id] && norm(world.entities[id].name) === norm(name));
    const best = cand.find(id => id === world.player.hands.right || id === world.player.hands.left) || cand.find(id => id === target) || cand.sort((a, b) => dist(a) - dist(b))[0];
    if (!best) return null; // something it needs isn't here - ask the AI
    map[oldId] = best; used.add(best);
  }
  return swapIds(structuredClone(hit.proposal), map);
}
// ------------------------------------------------------------------ learned tool uses
// Whatever you do to a thing with the tool in your hand ("swing the rock at the bush", "carve twigs off the bush with
// the rock") goes to the AI the first time. If it worked, that tool learns it for that kind of target - every item of
// the same name knows it. Then looking at that target with that tool offers "Hold left click: ..." (right click
// cycles through what it knows), which plays out for the time the AI gave and happens with no AI call. Each use
// wears the tool down; it breaks at 0. Your other hand never matters for a learned use.
const HIT_WORDS = /\b(swing|hit|strike|smash|bash|whack|hammer|chop|hack|punch|pound|break|crack|chip|split|knock)\b/i, THROW_WORDS = /\b(throw|toss|hurl|lob|chuck|pitch)\b/i;
// the hand you use tools with: the right, or the left when the right is too hurt to grip
// the hand you use tools with: the right (or the left if the right is too hurt to grip); if that hand is empty and the other holds something, the other
const toolHand = () => { const a = abilities(world), h = world.player.hands, pref = !a.right_grip && a.left_grip ? "left" : "right", other = pref === "right" ? "left" : "right"; return !h[pref] && h[other] && a[other + "_grip"] ? other : pref; };
const toolItem = () => world.entities[world.player.hands[toolHand()]];
const useText = (verb, tool, t) => { const h = toolHand();
  return verb === "throw" ? `throw the ${tool.name} in my ${h} hand at the ${t.name} I'm looking at (only the ${tool.name} is used)`
    : tool ? `swing the ${tool.name} in my ${h} hand hard at the ${t.name} I'm looking at (only the ${tool.name} is used - my other hand plays no part)` : `punch the ${t.name} I'm looking at with my ${h} fist`; };
const isUseText = text => /I'm looking at/.test(text) && /^(hit|throw|punch|swing) the /.test(text);
const nounOf = s => norm(s).split(" ").pop();
// Everything you know how to do to this thing with what you hold now: uses of the item in either hand (tool hand
// first) and bare-hand uses ("(hands)"). Each entry carries the held item it uses (heldId).
const HANDS = "(hands)";
function learnedList(t) {
  if (!t || !(t.fixed || t.immovable) || t.id === "ground_sand") return [];
  const a = abilities(world), hands = [toolHand(), toolHand() === "right" ? "left" : "right"].filter(h => a[h + "_grip"]);
  const out = [], seenTool = new Set();
  for (const h of hands) {
    const e = world.entities[world.player.hands[h]]; if (!e || seenTool.has(e.name)) continue; seenTool.add(e.name);
    for (const u of world.toolUses?.[e.name] || []) if (u.target === t.name && u.proposal) out.push({ ...u, heldId: e.id, hand: h });
  }
  for (const u of world.toolUses?.[HANDS] || []) if (u.target === t.name && u.proposal) out.push({ ...u, heldId: null, hand: toolHand() });
  return out;
}
// The right-click list for a thing: everything you know to do to it, then "new prompt…" (type something new).
const NEW_PROMPT = "__new__";
const cyclable = t => t && (t.fixed || t.immovable) && t.id !== "ground_sand" && reachableIds(world).has(t.id);
function learnedFor(t) {
  if (!cyclable(t)) return null;
  const L = learnedList(t), key = `${t.name}`, want = world.toolDefault?.[key];
  if (want === NEW_PROMPT || !L.length) return want === NEW_PROMPT ? { newPrompt: true, label: "new prompt…", idx: L.length, count: L.length + 1, key } : null;
  let idx = L.findIndex(u => u.label === want); if (idx < 0) idx = L.length - 1;
  return { ...L[idx], idx, count: L.length + 1, key };
}
function cycleLearned(t) {
  if (!cyclable(t)) return false;
  const L = learnedList(t), k = learnedFor(t), next = k ? (k.idx + 1) % (L.length + 1) : 0;
  (world.toolDefault ||= {})[t.name] = next === L.length ? NEW_PROMPT : L[next].label; persist();
  updateTarget(); return true;
}
// a learned use, rewritten for the held item and target you have now (and anything else it needs, by name)
function replayFor(k, t) {
  const forced = { [k.targetId]: t.id }; if (k.toolId) { if (!k.heldId) return null; forced[k.toolId] = k.heldId; }
  return remapHit({ proposal: k.proposal, names: k.names }, forced);
}
// what kind of tool it handles like, from its name and weight (shown once it has a known use)
function toolClass(e) {
  const n = norm(e.name), g = e.mass_g;
  if (/pick ?axe|pick\b|mattock/.test(n)) return "pickaxe";
  if (/\baxe|hatchet|tomahawk/.test(n)) return "axe";
  if (/sword|machete|knife|blade|shard|flake/.test(n)) return "blade";
  if (/spear|pole|stake|javelin/.test(n)) return "spear";
  if (/bow\b|sling/.test(n)) return "launcher";
  if (/hammer|mallet|maul/.test(n)) return "hammer";
  if (/stone|rock|cobble|chunk|brick/.test(n)) return g < 1500 ? "hammerstone / throwing stone" : "heavy rock";
  if (/branch|stick|club|bat|bone|pipe|bar|limb/.test(n)) return "club";
  return g < 400 ? "light thing to throw" : "improvised club";
}
// Any command that does something to a fixed thing (a bush, a cactus, a boulder) is learned: with the held item it
// used (named in what you said, or used in the answer), or as a bare-hand use. Returns null when learned, or why not.
// tSnap: the target as it was before (it may be used up now).
let lastLearned = null;
function learnUse(text, proposal, res, tgtId, toolId, tSnap = null, forced = false) {
  const acted = [...(proposal.modify || []).map(m => m.id), ...(proposal.create || []).flatMap(c => c.from || []), ...(proposal.consume || [])].map(id => world.entities[id] || (tSnap?.id === id ? tSnap : null)).filter(e => e && (e.fixed || e.immovable) && e.id !== "ground_sand");
  const looked = world.entities[tgtId] || tSnap;
  const t = looked && acted.some(e => e.id === looked.id) ? looked : acted[0] || looked;
  if (!t) return "look at the thing you want to use it on";
  const tName = tSnap?.id === t.id ? tSnap.name : t.name; // saved under the name it had ("Joshua tree", not "Joshua tree cut")
  if (!(t.fixed || t.immovable)) return `the ${t.name} is something you can pick up - learned uses are for things fixed in place (use the crafting grid for those)`;
  if (!res.ok) return "it didn't work";
  if (!forced && !safeToRepeat(text, proposal, tSnap)) return "that depends on luck or other things";
  if (!idsIn(proposal).has(t.id) && !(proposal.create || []).some(c => (c.from || []).includes(t.id))) return `nothing happened to the ${t.name}`;
  // the held item it used: named in the text, or used in the answer; otherwise it's done by hand
  let tool = world.entities[toolId];
  // naming it isn't enough ("dig the rubble with the tin can"): if the answer neither used nor wore it, hands do the job - any item, or none
  if (tool && !(isUseText(text) || idsIn(proposal).has(tool.id) || Number(proposal.tool_wear) > 0)) tool = null;
  // keep only what concerns the tool, the target and the ground; the tool stays in hand, its wear is handled below
  const keep = id => id === t.id || id === "ground_sand";
  const p = structuredClone(proposal);
  p.move = (p.move || []).filter(m => keep(m.id)); p.consume = (p.consume || []).filter(keep);
  p.modify = (p.modify || []).filter(m => keep(m.id)); p.ingest = []; p.fill = []; p.body = []; // a scratch the first time is not repeated every swing
  p.create = (p.create || []).map(c => ({ ...c, from: (c.from || []).filter(id => keep(id) || id === tool?.id) })).filter(c => c.from.length);
  if (!p.create.length && !p.modify.length && !p.move.length && !p.consume.length) return `nothing came off or changed on the ${t.name}`;
  const names = {}; for (const id of idsIn(p)) names[id] = id === t.id ? tName : world.entities[id]?.name;
  if (tool) delete names[tool.id];
  const verb = THROW_WORDS.test(text) ? "throw" : HIT_WORDS.test(text) ? "hit" : "use";
  const label = submitShow && !isUseText(submitShow) ? submitShow.trim().slice(0, 80) : isUseText(text) && tool ? (verb === "throw" ? `throw the ${tool.name} at the ${t.name}` : `swing the ${tool.name} at the ${t.name}`)
    : text.replace(/\s+/g, " ").replace(/ (in|with|using) (my|the) (left|right) hand\b/i, "").replace(/ in my (left|right) hand\b/i, "").replace(/ I'm looking at/i, "").trim().slice(0, 80);
  const made = (p.create || []).map(c => c.name);
  const entry = { verb, label, text, target: tName, toolId: tool?.id || null, targetId: t.id, proposal: p, names,
    result: made.length ? made.join(", ") : (p.reason || "").slice(0, 60),
    seconds: Math.max(0.6, Math.min(10, Number(proposal.action_seconds) || 1.2)),
    wear: tool ? Math.max(0, Math.min(50, Number(proposal.tool_wear) || 0)) : 0 };
  const key = tool ? tool.name : HANDS, reg = (world.toolUses ||= {}), list = reg[key] || [];
  reg[key] = list.filter(u => !(u.target === tName && norm(u.label) === norm(label))).concat([entry]).slice(-24);
  (world.toolDefault ||= {})[tName] = label; lastLearned = entry; // the new one becomes the default
  if (tool) {
    for (const e of Object.values(world.entities)) if (e.name === tool.name) { delete e.uses; delete e.handles_like; }
    // the first use wears the tool too (unless the AI already changed its condition)
    if (!(proposal.modify || []).some(m => m.id === tool.id && Number(m.condition) >= 0)) wearTool(tool.id, entry.wear);
  }
  return null;
}
// a tool loses condition with each use; at 0 it breaks
function wearTool(id, wear) {
  const e = world.entities[id]; if (!e || !(wear > 0)) return;
  e.condition = Math.max(0, Math.round((e.condition ?? 100) - wear));
  if (e.condition > 0) return;
  const r = applyProposal(world, { verdict: "success", reason: "", move: [], create: [], consume: [id], modify: [], ingest: [], fill: [], body: [], activity: "none", minutes: 0, narration: `The ${e.name} is worn out and breaks apart.` }, "tool breaks");
  for (const l of r.lines) addLog(world, "world", l);
  world.version++; renderLog(); persist();
}
let lastSubmitOk = false;
let submitShow = null;
async function submit(text, preset = null, show = null) { // show: what the log says you did (the AI still gets text)
  submitShow = show;
  // "learn tool: swing rock at cactus to despine it" = do it, and make sure it's remembered as a tool use
  let forceLearn = false, learnMsg = null; { const m = /^\s*learn(?: tool)?\s*:\s*(.+)$/i.exec(text || ""); if (m && !preset) { text = m[1].trim(); forceLearn = true; } } // preset: a learned answer to apply without asking the AI
  text = text.trim();
  if (!text || busy || !world.player.alive || world.player.rescued) return;
  if (!preset && SHOT_WORDS.test(text) && !NOT_SHOT.test(text) && !/^\s*\(/.test(text) && await shoot(text, show)) return; // throw / shoot: flies for real
  $("cmdInput").value = "";
  closeChat(true);
  say("you", show || text);
  // "combine them" / "put these together": say which two things, so the AI never has to guess
  const hl = world.entities[world.player.hands.left], hr = world.entities[world.player.hands.right];
  if (/\b(combine|merge|join|attach|put together|tie together|stick together|mix)\b/i.test(text) && hl && hr && !/\b(with|to|and|into)\b.*\w{3}/i.test(text.replace(/\b(them|these|both|together|items|things)\b/gi, ""))) text = `${text} (the ${hr.name} in my right hand and the ${hl.name} in my left hand)`;
  busy = true; renderLog();
  cancelledByYou = false; currentAbort = new AbortController(); aiAbort.signal = currentAbort.signal; setBusyUI();
  imagePause.set(true);
  const tr = { text, time: timeLabel(world.time_min), steps: [], t0: performance.now() };
  traces.unshift(tr); if (traces.length > 15) traces.pop();
  const step = (kind, data) => { tr.steps.push({ kind, ...(lastCall && kind !== "audit" && kind !== "final" ? { ms: lastCall.ms, thinking: lastCall.thinking } : {}), data }); renderDebug(); };
  try {
    const ctx = aiContext(world, target);
    tr.context = ctx;
    let vetoed = false;
    const kevP = kevState.on && kevState.available && !cacheLookup(text) ? kevJudge(ctx, text).catch(err => ({ error: err.message })) : Promise.resolve(null); // Kev's second opinion, in parallel
    // the tool: a held thing the text names, else the tool hand, else whatever the other hand holds
    const held = ["right", "left"].map(h => world.player.hands[h]).filter(Boolean), tgt0 = target, tSnap = target && world.entities[target] ? structuredClone(world.entities[target]) : null;
    const tool0 = held.find(id => norm(text).includes(nounOf(world.entities[id].name))) || world.player.hands[toolHand()] || held[0];
    // searching a place you already went through: answered at once, no AI call
    const already = SEARCH_WORDS.test(text) ? repair({ move: [], create: [] }, text) : null;
    const cached = preset || cacheLookup(text) || (already?.verdict === "impossible" ? already : null);
    let proposal = cached || repair(await propose(ctx, text), text);
    step(cached ? "cached answer (no AI call)" : "proposal", proposal);
    // Dry-run on a copy: does the result match what the AI says happened? Up to two correction rounds.
    // If it still doesn't add up, nothing happens - better than applying a wrong change.
    let complaint = cached ? null : audit(proposal, text);
    for (let round = 0; complaint && round < 1; round++) { // one correction round: a second rarely helps and doubles the wait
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
    // Kev, when it is confident the attempt can't realistically work, overrides a "success" (not plain picking up / drinking)
    const kev = cached ? null : await kevP;
    if (kev) { step("kev", kev); kevState.last = { ...kev, text }; }
    const simple = !(proposal.create || []).length && !(proposal.consume || []).length && !(proposal.body || []).length;
    if (kev && !kev.error && kev.impossible >= kevState.veto && (proposal.verdict === "success" || proposal.verdict === "partial") && !looksEmpty(proposal) && !simple) {
      step("kev veto", `${Math.round(kev.impossible * 100)}% sure it can't be done - the attempt fails`);
      vetoed = true;       proposal = { verdict: "impossible", reason: "You try, but it doesn't work - with what you have, that isn't realistically possible.", minutes: 3 };
      addLog(world, "sys", `⚖️ Kev is ${Math.round(kev.impossible * 100)}% sure that can't be done with what you have. (Turn Kev off in F4 if it gets in the way.)`);
    }
    const noChange = looksEmpty(proposal);
    const heldBefore = { ...world.player.hands };
    const res = applyProposal(world, structuredClone(proposal), text);
    if (res.ok && SEARCH_WORDS.test(text)) for (const c of proposal.create || []) for (const id of c.from || []) { const s = world.entities[id]; if (s?.fixed && !s.searched) { s.searched = true; s.desc = (s.desc || "") + " (Already searched: whatever was loose inside has been taken.)"; } }
    if (!cached && !complaint && !vetoed && res.ok && !noChange && safeToRepeat(text, proposal)) cacheStore(text, proposal);
    if (craftNow && !cached && !complaint && !vetoed) learnMsg = learnRecipe(craftNow, text, proposal, res);
    else     if ((!cached || forceLearn) && !complaint && !vetoed && !skipLearn) { lastLearned = null;
      const why = learnUse(text, proposal, res, tgt0, tool0, tSnap, forceLearn);
      if (forceLearn && why) learnMsg = `(Couldn't learn that as a use: ${why}.)`;
      else if (why && tool0 && !/^(look at|nothing|the .* is something you can pick up|it didn't work)/.test(why)) learnMsg = `(Not saved as a use of the ${world.entities[tool0]?.name || "tool"}: ${why}. Start with "learn tool:" to save it anyway.)`;
      else if (!why && lastLearned) learnMsg = `🧠 Learned: "${lastLearned.label}" on the ${lastLearned.target}${lastLearned.toolId ? ` with the ${world.entities[lastLearned.toolId]?.name || "tool"}` : " by hand"}. Look at one and hold left click to do it again; right click switches between what you know.`;
    } else if (forceLearn) learnMsg = "(Couldn't learn that as a tool use: it didn't work.)";
    lastSubmitOk = res.ok && !noChange;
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
    if (err.name === "AbortError") { addLog(world, "sys", cancelledByYou ? "(Cancelled - nothing happened.)" : "(The AI request was cut off before it answered - nothing happened. Try again.)"); } else
    addLog(world, "sys", `AI error: ${err.message}. Is Ollama running and the model downloaded? (see the launcher window)`);
  }
  tr.total_ms = Math.round(performance.now() - tr.t0);
  renderDebug();
  if (learnMsg) { addLog(world, "sys", learnMsg); renderLog(); }
  busy = false; currentAbort = null; aiAbort.signal = null; setBusyUI();
  imagePause.set(false);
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
$("thinkToggle").parentElement.insertAdjacentHTML("afterend", ` <label title="Kev-0.8B (github.com/jaredpalmer/kev) double-checks whether what you try is realistically possible"><input type="checkbox" id="kevToggle"> ⚖️ Kev second opinion</label>`);
$("kevToggle").checked = kevState.on;
$("kevToggle").onchange = ev => { setKev(ev.target.checked); showKev(); };
function showKev() { $("kevMark").classList.toggle("hidden", !(kevState.on && kevState.available)); }
$("thinkToggle").onchange = ev => { aiSettings.think = ev.target.checked; localStorage.setItem("adrift_think", ev.target.checked ? "1" : "0"); };

// Item words the AI might claim exist. Aliases cover the player's / AI's everyday words.
const ITEM_NOUNS = { lace: ["lace"], shoelace: ["lace"], hook: ["hook"], tab: ["tab"], thread: ["thread", "line"], string: ["string", "line", "lace", "thread"],
  rope: ["rope", "cord", "lace", "line"], cord: ["cord", "lace", "line"], strip: ["strip"], rag: ["rag", "strip", "cloth"], bandage: ["bandage", "strip"],
  bottle: ["bottle"], cup: ["cup"], bowl: ["bowl"], blade: ["blade", "shard", "knife"], knife: ["knife", "blade"], shard: ["shard", "blade", "piece"],
  spear: ["spear"], hat: ["hat"], mirror: ["mirror", "reflect"], bait: ["bait"], plank: ["plank", "wood"], stick: ["stick"], net: ["net"],
  pouch: ["pouch", "bag"], bag: ["bag", "pouch"], sling: ["sling"], jeans: ["jeans"], pants: ["jeans", "pants"], shirt: ["shirt"],
  sneaker: ["sneaker", "shoe"], shoe: ["sneaker", "shoe"], belt: ["belt"], sock: ["sock"], button: ["button"], rivet: ["rivet"],
  wire: ["wire"], paddle: ["paddle"], oar: ["oar"], sail: ["sail"], lens: ["lens"],
  brick: ["brick"], nail: ["nail"], branch: ["branch", "limb", "stick", "log", "wood"], twig: ["twig", "stick", "branch", "kindling"], limb: ["limb", "branch", "log"], log: ["log", "trunk", "limb"] };

// Deterministic clean-up before auditing: things small models reliably get wrong that the game can fix itself.
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function repair(p, text) {
  if (!p || !Array.isArray(p.move)) return p;
  // a place already searched gives nothing new the next time ("search the cabin" over and over made endless loot)
  const searchedHere = SEARCH_WORDS.test(text) && Object.values(world.entities).find(e => e.searched && (e.id === target || norm(text).includes(norm(e.name).split(" ").slice(-1)[0])));
  if (searchedHere && !(p.create || []).some(c => (c.from || []).some(id => world.entities[id] && !world.entities[id].searched && !world.entities[id].fixed)))
    return { verdict: "impossible", reason: `You've already been through the ${searchedHere.name} - there's nothing loose left to find.`, minutes: 2, move: [], create: [], consume: [], modify: [], ingest: [], fill: [], body: [] };
  if (SEARCH_WORDS.test(text) && (p.create || []).some(c => (c.from || []).some(id => world.entities[id]?.searched))) {
    const left = (p.create || []).filter(c => !(c.from || []).some(id => world.entities[id]?.searched));
    if (!left.length) return { verdict: "impossible", reason: "You've already been through it - there's nothing loose left to find.", minutes: 2, move: [], create: [], consume: [], modify: [], ingest: [], fill: [], body: [] };
    p.create = left;
  }
  // hitting / using something doesn't mean letting go of it: a held item only goes to the ground if the player said so
  if (!/\b(drop|put|place|set|lay|leave|throw|toss|let go|down|ground|floor)\b/i.test(text))
    p.move = p.move.filter(m => !((m.to === "boat" || m.to === "ground") && Object.values(world.player.hands).includes(m.id)));
  // "smash the boulder with my rock" answered as: the rock is used up and a rock comes back (made from rock + boulder).
  // The striking rock is still there - keep it, and the new piece comes only out of the big thing.
  for (const c of p.create || []) {
    const from = (c.from || []).map(id => world.entities[id]).filter(Boolean), big = from.find(e => e.fixed), tool = from.find(e => !e.fixed && e.place?.kind === "hand");
    if (!big || !tool || !(p.consume || []).includes(tool.id)) continue;
    p.consume = p.consume.filter(id => id !== tool.id);
    c.from = c.from.filter(id => id !== tool.id);
    c.mass_g = Math.max(50, Math.round((c.mass_g || 0) - (norm(c.name) === norm(tool.name) || c.mass_g > tool.mass_g ? tool.mass_g : 0)) || 300);
    if (norm(c.name) === norm(tool.name)) c.name = `${tool.name.replace(/^(fist-sized|small|large|big)\s+/i, "")} chip of ${big.name}`.replace(/^rock chip/, "chunk");
    if (c.to === "right_hand" || c.to === "left_hand") { const free = ["right", "left"].find(h => !world.player.hands[h]); c.to = free ? `${free}_hand` : "boat"; }
  }
  // "plant the cactus cutting in the hole" answered with the planted cutting made only from the hole: the cactus has
  // to come from somewhere - add the held / nearby thing it obviously comes from (shares a word and the material)
  { const words = s => norm(s).split(" ").filter(x => x.length > 2 && !/^(the|and|with|from|into|planted|small|piece)$/.test(x));
    const pool = [world.player.hands.right, world.player.hands.left, ...reachableIds(world)].map(id => world.entities[id]).filter((e, i, a) => e && !e.fixed && a.indexOf(e) === i);
    for (const c of p.create || []) {
      const from = (c.from ||= []), srcMats = from.flatMap(id => (world.entities[id]?.materials || []).map(norm));
      const missing = (c.materials || []).map(norm).filter(m => m && !srcMats.some(s => s.includes(m) || m.includes(s)));
      if (!missing.length) continue;
      const cw = new Set([...words(c.name), ...words(text)]);
      const src = pool.find(e => !from.includes(e.id) && words(e.name).some(x => cw.has(x)) && (e.materials || []).map(norm).some(m => missing.some(x => m.includes(x) || x.includes(m))))
        || pool.find(e => !from.includes(e.id) && words(e.name).some(x => cw.has(x)));
      if (src) { from.push(src.id); if (/\b(plant|sow|bury)\b/i.test(text) && !(p.consume ||= []).includes(src.id)) p.consume.push(src.id); }
    }
  }
  // crafting: everything you put in the grid goes into what you make (the pot IS the purse), unless the answer
  // does something else with it (sharpens it, keeps it as the tool it used)
  if (craftNow && (p.create || []).length) {
    for (const c of p.create) if (!/\b(hole|pit|trench|shelter|lean-to|windbreak|campsite)s?\b/i.test(c.name || "")) c.can_pick_up = true; // something you crafted in your hands can be carried
    const used = new Set([...(p.consume || []), ...(p.modify || []).map(m => m.id), ...(p.move || []).map(m => m.id), ...p.create.flatMap(c => c.from || [])]);
    for (const id of craftNow) if (world.entities[id] && !used.has(id)) { (p.consume ||= []).push(id); (p.create[0].from ||= []).push(id); }
    for (const c of p.create) for (const id of c.from || []) if (craftNow.includes(id) && !(p.modify || []).some(m => m.id === id) && !(p.consume || []).includes(id)) p.consume.push(id);
  }
  // swinging a tool you hold doesn't hurt the hand holding it (the model likes to add "a small cut" every time) -
  // unless you say it slips, or you hit with your bare fist
  if (HIT_WORDS.test(text) && Object.values(world.player.hands).some(Boolean) && !/\b(slip|hurt|injur|cut (my|your)self|bare|fist|punch|careless)/i.test(text))
    p.body = (p.body || []).filter(b => !/hand|arm|finger|wrist/i.test(String(b.part)));
  // a big fixed thing (a cactus, a tree, a boulder) doesn't vanish because a few chunks were taken from it
  p.consume = (p.consume || []).filter(id => {
    const e = world.entities[id]; if (!e || !(e.fixed || e.immovable)) return true;
    const taken = (p.create || []).filter(c => (c.from || []).includes(id)).reduce((s, c) => s + (Number(c.mass_g) || 0) * (Number(c.count) || 1), 0);
    return !(taken > 0 && taken < e.mass_g * 0.5) || /\b(all|whole|entire|uproot|fell|chop down|cut down|burn)\b/i.test(text);
  });
  // "hit the tree with my rock" answered with a NEW ROCK: the rock is still in your hand, that's a duplicate.
  // Only copies of the tool are dropped - leaves, bark, twigs, chips knocked off what you hit are fine
  // (they come out of the thing you struck, even if the model only listed the tool as the source).
  if (HIT_WORDS.test(text) && !THROW_WORDS.test(text)) {
    const tools = Object.values(world.player.hands).filter(Boolean).map(id => world.entities[id]).filter(Boolean);
    const struck = world.entities[target] && !tools.some(t => t.id === target) ? world.entities[target] : null;
    const noun = s => norm(s).split(" ").pop();
    p.create = (p.create || []).filter(c => {
      const from = (c.from || []).filter(id => !tools.some(t => t.id === id));
      const tool = tools.find(t => (c.from || []).includes(t.id) || noun(t.name) === noun(c.name));
      const mats = (c.materials || []).map(norm), srcMats = new Set([...from.map(id => world.entities[id]), struck].filter(Boolean).flatMap(s => (s.materials || []).map(norm)));
      const copyOfTool = tool && !from.some(id => world.entities[id]?.fixed || world.entities[id]?.immovable) && noun(tool.name) === noun(c.name) && !mats.some(m => srcMats.has(m) && !(tool.materials || []).map(norm).includes(m));
      if (copyOfTool) return false;
      if (!from.length) { if (!struck) return false; from.push(struck.id); }
      c.from = from; return true;
    });
    p.consume = (p.consume || []).filter(id => !tools.some(t => t.id === id)); // striking with it doesn't use it up (wear shows as condition)
  }
  // "grab a brick from the rubble" proposed as moving the whole (fixed) pile: take one piece of it instead,
  // named from the narration ("a brick from the rubble" -> brick)
  for (const m of [...p.move]) {
    const e = world.entities[m.id];
    if (!e?.fixed || (p.create || []).some(c => (c.from || []).includes(e.id))) continue;
    if (e.immovable) { p.move = p.move.filter(x => x !== m); continue; } // a hole or shelter you made: it just stays put, there is no "piece" of it
    const said = String(p.narration || "").match(/\b(?:an?|one|two|three|some|a few|a handful of|handful of)\s+((?:[a-z-]+\s){0,2}?[a-z-]+?)s?\s+(?:from|off|out of)\b/i);
    const name = (said ? said[1] : `piece of the ${e.name}`).replace(/^(small|large|big|loose)\s+/i, "").slice(0, 40);
    const g = /brick/.test(name) ? 2300 : /nail|screw/.test(name) ? 15 : /stone|rock|chunk/.test(name) ? 1200 : /limb|branch|log/.test(name) ? 1500 : /twig|leaf|spine|fibre|fiber/.test(name) ? 40 : 600;
    (p.create ||= []).push({ name, emoji: "", emoji_keywords: [], from: [e.id], materials: e.materials || [], mass_g: g, tags: [], quality: 0.5, count: 1,
      to: /hand/.test(m.to) ? m.to : "ground", worn_slot: "", container: "", desc: `Taken from the ${e.name}.`, timer_min: 0, after_timer: "" });
  }
  // something fixed that a piece was taken from stays put (small models also "move" the tree they cut a limb off)
  p.move = p.move.filter(m => !(world.entities[m.id]?.fixed && (p.create || []).some(c => (c.from || []).includes(m.id))));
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
  // "two flakes break off and fall to the ground" with nothing in "create": the pieces it describes must exist
  { const t = target && world.entities[target];
    if (t && (t.fixed || t.immovable) && t.id !== "ground_sand" && !(p.create || []).length && !/\b(no|nothing|doesn't|does not|fail)\b[^.]*\b(off|loose)\b/i.test(p.narration || "")
      && /\b(break|breaks|broke|chip|chips|chipped|knock|knocks|knocked|flake|flakes|splinter|splinters|peel|peels|strip|strips|come|comes|fall|falls|drop|drops|tear|tears)\b[^.]*\b(off|loose|away|free|to the ground|on the ground)\b/i.test(p.narration || ""))
      return `Your narration says pieces come off the ${t.name} ("${p.narration}") but "create" is empty, so nothing would appear. Add them: {"name": "<the pieces, e.g. ${(t.materials?.[0] || "")} flakes>", "from": ["${t.id}"], "mass_g": 100, "count": 2, "to": "ground"}. If nothing really comes off, say so in the narration instead.`;
  }
  if (looksEmpty(p) && !LOOK_ONLY.test(text)) {
    const t = target && world.entities[target];
    if (t && (t.fixed || t.immovable) && t.id !== "ground_sand" && !/\b(no|not|can't|cannot|nothing|fail)/i.test(p.narration || ""))
      return `Your narration says "${p.narration}" but you listed NO changes, so nothing would happen. The player is working on the ${t.name} (id "${t.id}"). Do it: put what they asked for in "create" with "from": ["${t.id}"] and "to": "ground" - for example {"name": "<what they asked for, e.g. despined ${t.name} chunk>", "from": ["${t.id}"], "mass_g": 300, "to": "ground"} (one entry per kind of thing, e.g. the chunks and the spines), and "modify" the ${t.name}'s condition. Several steps in one command are all done now.`;
    return `Your narration says "${p.narration}" but you listed NO changes (move/create/consume/modify/ingest are all empty), so nothing would happen in the game. If it really happened, add the matching entries. If nothing physically changes, keep them empty.`;
  }
  if (p.verdict !== "success" && p.verdict !== "partial") return null;
  // a tree / rock / pile can't walk off: cutting or breaking a piece off it is a create "from" it
  for (const m of p.move || []) {
    const e = world.entities[m.id];
    if (e?.fixed && !(p.create || []).some(c => (c.from || []).includes(e.id))) return `The ${e.name} (${e.id}) is fixed in place and can't be moved. If the player cuts, breaks, digs or takes a piece off it, CREATE that piece with "from": ["${e.id}"] (a realistic size and mass for the tool used) and do not move the ${e.name}.`;
  }
  // "useful rubble items": name what it really is, one kind of thing per create
  for (const c of p.create || []) if (/\b(items?|stuff|things|materials|useful|assorted|various|misc\w*|objects?|resources?)\b/i.test(c.name || "")) {
    return `"${c.name}" is too vague. Name each created thing for exactly what it is (e.g. "red clay brick", "handful of rusty square nails", "flat stone") - one kind of thing per create entry, with "count" for several of the same.`;
  }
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
const inv = { held: null, open: new Set(), craft: [null, null, null, null], book: false };
document.body.insertAdjacentHTML("beforeend", `<div id="inv" class="hidden"><div class="invhead"><b>🎒 Inventory</b>
  <span class="dim">click to lift · click a slot to put it there · click another item to swap · shift-click to hands / pockets · shift+right-click drops · right-click a bag / pot to look inside · E, I or Esc closes</span><button id="invClose">✕</button></div>
  <div id="invBody"></div><div id="invMsg"></div></div><div id="invCursor"></div><div id="invTip" class="hidden"></div>`);
const invOpen = () => !$("inv").classList.contains("hidden");
function openInv() { inv.held = null; inv.open.clear(); $("inv").classList.remove("hidden"); $("invMsg").textContent = ""; document.exitPointerLock(); renderInv(); }
function closeInv() { inv.held = null; inv.craft = [null, null, null, null]; // like a crafting table: what you left in the grid goes back where it came from
  $("inv").classList.add("hidden"); $("invCursor").innerHTML = ""; $("invTip").classList.add("hidden"); lockMouse(); }
$("invClose").onclick = closeInv;
function slotHtml(e, dest, label = "") {
  const d = Object.entries(dest).map(([k, v]) => `data-${k}="${escapeHtml(String(v))}"`).join(" ");
  if (!e) return `<div class="slot empty" ${d}>${label ? `<span class="lbl">${escapeHtml(label)}</span>` : ""}</div>`;
  // it sits in the crafting grid now: its old place shows empty (click to take it back out of the grid)
  if (inv.craft.includes(e.id)) return `<div class="slot empty ingrid" data-ingrid="${e.id}" title="The ${escapeHtml(e.name)} is in the crafting grid - click to take it back">${label ? `<span class="lbl">${escapeHtml(label)}</span>` : ""}</div>`;
  wantIcon(e);
  const kids = childrenOf(world, e.id).length, lit = e.tags?.includes("burning") || e.tags?.includes("embers");
  return `<div class="slot${lit ? " fire" : ""}${e.fixed ? " stuck" : ""}${inv.open.has(e.id) ? " open" : ""}${inv.held === e.id ? " empty" : ""}" data-id="${e.id}" ${d}>${inv.held === e.id ? "" : iconHtml(e)}${kids ? `<span class="cnt">${kids}</span>` : ""}<span class="lbl">${escapeHtml(label || e.name)}</span></div>`;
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
    html.push(`<h5>${h.emoji} ${escapeHtml(h.name)} · ${st.label === "pocket" ? "pockets" : "inside"} <span class="dim">(up to ${fmtMass(st.item_g)} each)</span></h5><div class="row">${cells.join("")}</div>`);
  }
  // ---- crafting: a 2x2 grid of things you have (they stay where they are until crafted), and the book of learned crafts
  const reach = reachableIds(W);
  inv.craft = inv.craft.map(id => id && E(id) && reach.has(id) && !E(id).fixed ? id : null);
  const cells = inv.craft.map((id, i) => { const e = E(id); return `<div class="slot craftCell" data-craft="${i}" title="${e ? escapeHtml(e.name) + " - click to take it out of the grid" : "Pick something up, then click here"}">${e ? iconHtml(e) + `<span class="lbl">${escapeHtml(e.name)}</span>` : ""}</div>`; }).join("");
  // the book: what you can make now on top, then (folded) what you have some of the parts for, then the rest
  const have = new Set([...reach].map(E).filter(e => e && !e.fixed).map(e => norm(e.name)));
  const row = (r, i, ok) => `<div class="recipe${ok ? " ok" : ""}"><span>${r.inputs.map(n => `<span class="${have.has(norm(n)) ? "" : "miss"}">${escapeHtml(n)}</span>`).join(" + ")} → <b>${r.outputs.map(escapeHtml).join(", ")}</b> <span class="dim">(${r.seconds}s)</span></span>${ok ? ` <button data-recipe="${i}">Craft</button>` : ""}</div>`;
  const groups = { ready: [], some: [], none: [] };
  (W.recipes || []).forEach((r, i) => { const n = r.inputs.filter(x => have.has(norm(x))).length; (recipeReady(r) ? groups.ready : n ? groups.some : groups.none).push(row(r, i, recipeReady(r))); });
  const fold = (key, title, list) => list.length ? `<details class="bookGroup" data-fold="${key}"${inv.fold?.[key] ? " open" : ""}><summary>${title} (${list.length})</summary>${list.join("")}</details>` : "";
  const book = (groups.ready.length ? `<div class="bookGroup"><div class="bookHead">Can make now (${groups.ready.length})</div>${groups.ready.join("")}</div>` : `<p class="dim">Nothing you can make right now.</p>`)
    + fold("some", "Have some of the parts", groups.some) + fold("none", "Missing everything", groups.none);
  const craftHtml = (`<h5>🔨 Crafting</h5>${craftQueueHtml()}<p class="dim small">Put things in the grid, then Craft. The AI decides what they make, and it is learned for next time.</p>
    <div class="craftRow"><div class="craftGrid" title="Right click: switch between what these make">${cells}</div>${gridRecipes().length ? `<div class="makes">Makes: <b>${escapeHtml(pickedRecipe().outputs.join(", "))}</b>${gridRecipes().length > 1 ? ` <span class="dim">(${inv.pick + 1}/${gridRecipes().length} · right click the grid to switch)</span>` : ""}</div>` : ""}<input id="craftWant" autocomplete="off" placeholder="what to make (optional), e.g. a knife" value="${escapeHtml(inv.want || "")}"><div><button id="craftBtn">🔨 Craft</button> <button id="craftClear">Clear</button> <button id="bookBtn">📖 Crafting book (${(W.recipes || []).length})</button></div></div>
    ${inv.book ? `<div class="book">${(W.recipes || []).length ? book : `<p class="dim">Nothing learned yet. Craft something first.</p>`}</div>` : ""}`);
  const worn = wornIds(W).map(E);
  html.push(`<h5>👕 Wearing</h5><div class="row">${worn.map(e => slotHtml(e, { to: "worn" }, e.place.slot)).join("")}${slotHtml(null, { to: "worn" }, "wear")}</div>`);
  // loose things, plus things made here that stay put (a hole, a planted cutting, rubble on a bush) - shown, but can't be picked up
  const ground = [...reachableIds(W)].map(E).filter(e => e && e.place.kind === "boat" && (!e.fixed || (!e.feature && e.id !== "ground_sand" && e.id !== "boat_01"))).sort((a, b) => (a.fixed - b.fixed) || distToPlayer(W, a) - distToPlayer(W, b)).slice(0, 30);
  html.push(`<h5>⬇️ ${DESERT ? "On the ground around you" : "In the boat"}</h5><div class="row">${ground.map(e => slotHtml(e, { to: "boat" })).join("")}${slotHtml(null, { to: "boat" }, DESERT ? "drop" : "put down")}</div>`);
  const ld = loadInfo(W);
  html.push(`<p class="dim">Carrying ${fmtKg(ld.kg)}${ld.speed < 1 ? ` · walking at ${Math.round(ld.speed * 100)}% speed` : ""}${ld.drain > 1.3 ? ` · tiring ${Math.round((ld.drain - 1) * 100)}% faster` : ""}</p>`);
  $("invBody").innerHTML = `<div class="invCols"><div class="invMain">${html.join("")}</div><div class="invSide">${craftHtml}</div></div>`;
  if (inv.wantFocus) { const i = $("craftWant"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  const held = E(inv.held);
  $("invCursor").innerHTML = held ? iconHtml(held) : "";
}
// Whatever you do by hand in the inventory goes in the log too, so the AI knows (jeans stuffed into a burning pot…)
function logHandMove(ids, before) {
  const lines = ids.map(i => world.entities[i]).filter(e => e && JSON.stringify(e.place) !== before[e.id]).map(e => `${e.emoji} ${e.name} → ${whereText(world, e)}`);
  if (lines.length) { addLog(world, "chg", `(by hand) ${lines.join("   ·   ")}`); renderLog(); }
}
const placesOf = ids => Object.fromEntries(ids.filter(i => world.entities[i]).map(i => [i, JSON.stringify(world.entities[i].place)]));
const invFailed = msg => msg && /can't|full|too |taken|isn't|out of reach|already|first|nothing/i.test(msg);
function invMove(id, dest) {
  const before = placesOf([id]);
  const msg = directMove(world, id, dest);
  if (dest.to === "worn" && /can't simply wear/.test(msg) && !world.entities[id]?.wearAsked) { // not sure it's clothing: ask once, then try again
    world.entities[id].wearAsked = true; $("invMsg").textContent = "Working out how that is worn…";
    classifyNew([id]).then(() => { const e = world.entities[id]; if (e && wearSlotFor(e)) invMove(id, dest); else $("invMsg").textContent = msg; });
    return false;
  }
  $("invMsg").textContent = msg;
  logHandMove([id], before);
  persist(); syncScene(); renderInv();
  return !invFailed(msg);
}
function invSwap(a, b) {
  const before = placesOf([a, b]);
  const msg = swapItems(world, a, b);
  $("invMsg").textContent = msg;
  logHandMove([a, b], before);
  persist(); syncScene(); renderInv();
  return !invFailed(msg);
}
// Shift-click: from anywhere into a free hand (right first); from a hand into the first pocket / pack with room.
// where a thing can go when your hands are full: containers you have open in the inventory first, then pockets,
// then a worn pack, then anything you hold that has room
function storageSpots(id) {
  const E = i => world.entities[i], ok = c => c && c.id !== id && storageOf(c);
  const worn = wornIds(world).map(E).filter(ok).sort((x, y) => (storageOf(x).label === "pocket" ? 0 : 1) - (storageOf(y).label === "pocket" ? 0 : 1));
  return [...new Set([...[...inv.open].map(E).filter(ok), ...worn, ...Object.values(world.player.hands).map(E).filter(ok)])];
}
// hands full and you pick up something you can wear: put it on, if nothing is already there
function wearIfFree(id) {
  const e = world.entities[id], slot = e && wearSlotFor(e); if (!slot) return null;
  const msg = directMove(world, id, { to: "worn" });
  return invFailed(msg) ? null : `Your hands are full, so you put on the ${e.name} (${slot}).`;
}
function stowAway(id) { // -> message, or null if nothing had room
  for (const c of storageSpots(id)) { const m = directMove(world, id, { to: "inside", container: c.id }); if (!invFailed(m)) return m || `You put it in the ${c.name}.`; }
  return null;
}
function invQuick(id) {
  const e = world.entities[id]; if (!e) return;
  if (e.place.kind !== "hand") {
    const h = ["right", "left"].find(h => !world.player.hands[h]);
    if (!h && e.place.kind === "boat") { // from the ground: hands are full, so a pocket or the pack
      const before = placesOf([id]); let msg = "Both hands are full and nothing you wear has room.";
      { const m = wearIfFree(id) || stowAway(id); if (m) msg = m; }
      $("invMsg").textContent = msg; logHandMove([id], before); persist(); syncScene(); renderInv(); return;
    }
    if (!h) { invMove(id, { to: "boat" }); if (!$("invMsg").textContent) $("invMsg").textContent = DESERT ? "Hands full - you set it on the ground." : "Hands full - you put it down."; return; }
    invMove(id, { to: `${h}_hand` }); return;
  }
  // nearest space outside your hands: pockets, then a worn pack, then anything you hold or opened that has room, then the ground
  const other = world.entities[world.player.hands[e.place.hand === "left" ? "right" : "left"]];
  const holders = [...wornIds(world).map(i => world.entities[i]).filter(h => h && storageOf(h) && h.id !== id).sort((x, y) => (storageOf(x).label === "pocket" ? 0 : 1) - (storageOf(y).label === "pocket" ? 0 : 1)),
    ...[other, ...[...inv.open].map(i => world.entities[i])].filter(h => h && storageOf(h) && h.id !== id)];
  const before = placesOf([id]);
  let msg = "";
  let placed = false;
  for (const h of holders) { const m = directMove(world, id, { to: "inside", container: h.id }); if (!invFailed(m)) { msg = m; placed = true; break; } }
  if (!placed) { msg = directMove(world, id, { to: "boat" }); if (!invFailed(msg)) msg = msg || (DESERT ? "No room in your pockets or pack - you set it on the ground." : "No room on you - you put it down."); }
  $("invMsg").textContent = msg; logHandMove([id], before); persist(); syncScene(); renderInv();
}
$("inv").addEventListener("click", ev => {
  const s = ev.target.closest(".slot"); if (!s) return;
  const id = s.dataset.id, dest = { to: s.dataset.to, container: s.dataset.container, idx: s.dataset.idx != null ? Number(s.dataset.idx) : undefined };
  if (ev.shiftKey && id && !inv.held) { invQuick(id); return; }
  if (!inv.held && id && world.entities[id]?.fixed) { $("invMsg").textContent = `The ${world.entities[id].name} stays where it is - you can't pick it up. Look at it to work on it.`; return; }
  if (!inv.held) { if (id) { inv.held = id; $("invMsg").textContent = ""; renderInv(); } return; }
  if (id === inv.held) { inv.held = null; renderInv(); return; }
  const target = id && world.entities[id];
  // onto a bag / pot / pocketed clothing: put it inside
  if (target && storageOf(target) && dest.to !== "inside" && !ev.altKey) { if (invMove(inv.held, { to: "inside", container: target.id })) inv.held = null; renderInv(); return; }
  // onto any other item: swap places (the other item ends up on your cursor's old spot)
  if (target && dest.to !== "worn") { if (invSwap(inv.held, id)) inv.held = null; renderInv(); return; }
  if (invMove(inv.held, dest)) inv.held = null;
  renderInv();
});
$("inv").addEventListener("contextmenu", ev => {
  ev.preventDefault();
  const s = ev.target.closest(".slot"), e = s && world.entities[s.dataset.id]; if (!e) return;
  if (ev.shiftKey) { if (e.place.kind !== "boat") { invMove(e.id, { to: "boat" }); if (inv.held === e.id) inv.held = null; } return; } // shift + right-click: drop it on the ground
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

// ------------------------------------------------------------------ chat: ☰ shows the whole history; T opens the typing bar
document.body.insertAdjacentHTML("beforeend", `<button id="logBtn" title="Show the whole log">☰</button><div id="suggest"></div>
  <div id="coords" class="hidden"></div>`);
$("logBtn").onclick = () => { logPinned = !logPinned; $("logBtn").classList.toggle("on", logPinned); renderLog(); };
function openChat(prefill = "") {
  $("cmd").classList.add("show"); document.exitPointerLock();
  const inp = $("cmdInput"); if (prefill) inp.value = prefill;
  inp.focus(); renderSuggest(); renderLog();
}
function closeChat(relock) {
  $("cmdInput").blur(); $("suggest").innerHTML = ""; $("log").style.bottom = "";
  if (!busy) $("cmd").classList.remove("show");
  renderLog(); if (relock) lockMouse();
}
$("cmdInput").addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== $("cmdInput")) { $("suggest").innerHTML = ""; $("log").style.bottom = ""; if (!busy && !local.on && !voiceOn) $("cmd").classList.remove("show"); renderLog(); } }, 0));
$("cmdInput").addEventListener("focus", () => { $("cmd").classList.add("show"); renderSuggest(); renderLog(); });
$("cmdInput").addEventListener("input", renderSuggest);
// Clickable suggestions: things you recently typed that fit what you're holding, plus a few obvious ones
function renderSuggest() {
  const held = ["left", "right"].map(h => world.entities[world.player.hands[h]]).filter(Boolean);
  const words = held.flatMap(e => e.name.toLowerCase().split(/[^a-z]+/).filter(x => x.length > 3));
  const typed = $("cmdInput").value.trim().toLowerCase();
  const recent = [...new Set(world.log.filter(l => l.who === "you").map(l => l.text.trim()).reverse())];
  const score = t => words.filter(x => t.toLowerCase().includes(x)).length;
  const picks = recent.filter(t => score(t) > 0).sort((a, b) => score(b) - score(a)).slice(0, 4);
  const extra = [];
  if (held.length === 2) extra.push("combine them");
  for (const e of held) {
    const n = e.name.toLowerCase();
    if (e.contents?.length) extra.push(`drink from the ${n}`);
    if (storageOf(e)) extra.push(`look inside the ${n}`); else extra.push(`put the ${n} in my pocket`);
  }
  if (!held.length) extra.push(...recent.slice(0, 3));
  const all = [...new Set([...picks, ...extra])].filter(t => !typed || t.toLowerCase().includes(typed)).slice(0, 6);
  $("suggest").innerHTML = all.map(t => `<button type="button" class="chip">${escapeHtml(t)}</button>`).join("");
  const sh = $("suggest").offsetHeight; $("log").style.bottom = (sh ? 58 + sh : 62) + "px";
}
$("suggest").addEventListener("mousedown", ev => ev.preventDefault()); // keep the typing bar focused
$("suggest").addEventListener("click", ev => { const b = ev.target.closest(".chip"); if (b) { $("cmdInput").value = b.textContent; $("cmdInput").focus(); renderSuggest(); } });

// ------------------------------------------------------------------ F3: where you are (like a block game's debug screen)
function toggleCoords() { $("coords").classList.toggle("hidden"); }
let fpsN = 0, fpsT = performance.now(), fps = 0;
function renderCoords() {
  fpsN++; const now = performance.now(); if (now - fpsT > 500) { fps = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now; }
  if ($("coords").classList.contains("hidden")) return;
  const p = world.player.pos || [0, 0, 0], deg = ((-yaw * 180 / Math.PI) % 360 + 360) % 360;
  const dir = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(deg / 45) % 8];
  const ld = loadInfo(world);
  $("coords").innerHTML = [`Adrift (${SCEN}) · ${fps} fps`, `XYZ: ${p[0].toFixed(2)} / ${(p[1] || 0).toFixed(2)} / ${p[2].toFixed(2)}`,
    `Facing: ${dir} (${deg.toFixed(1)}°) · pitch ${(pitch * 180 / Math.PI).toFixed(1)}°`, `Time: ${timeLabel(world.time_min)} · weather ${world.env.weather}`,
    `Carrying: ${fmtKg(ld.kg)} · speed ${Math.round(ld.speed * 100)}%`, `Looking at: ${world.entities[target]?.name || "-"}`,
    `Kev: ${!kevState.available ? "not running (create launcher\\kev\\.enabled and restart the launcher)" : kevState.on ? "running and judging" : "running, judging off (F4)"}`,
    ...(kevState.last ? [kevState.last.error ? `Kev last: error - ${kevState.last.error}` : `Kev last: "${kevState.last.text.slice(0, 40)}" -> ${Math.round(kevState.last.impossible * 100)}% can't be done (doable ${Math.round(kevState.last.doable * 100)}%, easy ${Math.round(kevState.last.trivial * 100)}%, hard ${Math.round(kevState.last.hard * 100)}%, ${kevState.last.ms} ms)${kevState.last.impossible >= kevState.veto ? ` (over the ${Math.round(kevState.veto * 100)}% line)` : ""}`] : []),
    ...(world.env.waypoints || []).map(w => { const dx = w.x - p[0], dz = w.z - p[2], b = ((Math.atan2(dx, -dz) * 180 / Math.PI) + 360) % 360; return `Waypoint ${w.n}: ${fmtDist(Math.hypot(dx, dz))} at ${b.toFixed(0)}°`; }), `F4: AI thinking`].map(escapeHtml).join("<br>");
}

// ------------------------------------------------------------------ cancel what you just said / typed
let currentAbort = null;
function setBusyUI() {
  const btn = $("cmd").querySelector("button:last-of-type"); // the Try button (doubles as Cancel)
  const working = busy || local.on || voiceOn || transcribing;
  btn.textContent = working ? "✕ Cancel" : "Try"; btn.id = working ? "cancelBtn" : ""; btn.type = working ? "button" : "submit";
  $("cmd").classList.toggle("busy", !!working);
}
$("cmd").addEventListener("click", ev => { if (ev.target.id === "cancelBtn") { ev.preventDefault(); cancelAll(); } });
let cancelledByYou = false;
function cancelAll() {
  cancelledByYou = true;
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
// Discovered items: click a picture -> it fades and asks "regen image?"; click again to make a new one. "undo image" swaps back.
const regen = { asking: null, busy: new Set(), undo: new Set(), err: {} };
function regenCell(d) {
  const n = d.name, img = iconUrls.get(n) ? `<img src="${iconUrls.get(n)}" alt="">` : d.emoji;
  const state = regen.busy.has(n) ? `<span class="ov on" title="Making a new picture…"><i class="spin"></i></span>` : regen.asking === n ? `<span class="ov on">regen image?</span>` : `<span class="ov">regen image?</span>`;
  return `<div class="regen${regen.asking === n || regen.busy.has(n) ? " faded" : ""}" data-regen="${escapeHtml(n)}">${img}${state}</div>`
    + (regen.undo.has(n) && !regen.busy.has(n) ? `<button class="undoImg" data-undo="${escapeHtml(n)}">undo image</button>` : "")
    + (regen.err[n] ? `<div class="regenErr">${escapeHtml(regen.err[n])}</div>` : "");
}
$("menu").addEventListener("click", async ev => {
  const u = ev.target.closest(".undoImg");
  if (u) { ev.stopPropagation(); const n = u.dataset.undo, url = await undoIcon(n); if (url !== undefined) { iconUrls.set(n, url); lastVersion = -1; } renderMenu(); return; }
  const c = ev.target.closest(".regen"); if (!c) return;
  ev.stopPropagation();
  const n = c.dataset.regen; delete regen.err[n];
  if (regen.busy.has(n)) return;
  if (regen.asking !== n) { regen.asking = n; renderMenu(); return; }
  regen.asking = null; regen.busy.add(n); renderMenu();
  try {
    const keys = DESERT && desertView ? spriteKeysFor(n) : [];
    if (keys.length) await desertView.regenSprites(keys); // the trees / bushes standing in the world change too
    const url = await regenIcon(n, world.discovered[n]?.desc || ""); iconUrls.set(n, url); regen.undo.add(n); lastVersion = -1;
  }
  catch (e) { regen.err[n] = e.message; }
  regen.busy.delete(n); renderMenu();
}, true);
function itemRow(emoji, name, desc) {
  return `<div class="item" data-name="${escapeHtml(name)}"><div class="e">${emoji}</div><div><div class="n">${escapeHtml(name)}</div><div class="d">${escapeHtml(desc)}</div></div></div>`;
}
function renderMenu() {
  if (tab === "discovered") {
    const list = Object.values(world.discovered).map((d, i) => ({ d, i })).sort((a, b) => ((b.d.t ?? -1) - (a.d.t ?? -1)) || b.i - a.i).map(x => x.d); // newest first
    $("tab-discovered").innerHTML = `<p class="dim">Click an item to put its name in your command. Click its picture to make a different one.</p>` +
      (list.length ? list.map(d => itemRow(regenCell(d), d.name, `${d.desc} — ${d.how} (${d.first_seen})`)).join("") : `<p class="dim">Nothing yet. Pick things up and make things.</p>`);
  }
  if (tab === "carrying") {
    const rows = [];
    const tree = e => { wantIcon(e); const kids = childrenOf(world, e.id), row = itemRow(iconHtml(e), e.name, `${whereText(world, e)} · ${describe(e)}`);
      return kids.length ? `<details class="nest"><summary>${row}</summary>${kids.map(tree).join("")}</details>` : row; };
    for (const h of ["left", "right"]) { const e = world.entities[world.player.hands[h]]; if (e) rows.push(tree(e)); }
    for (const id of wornIds(world)) rows.push(tree(world.entities[id]));
    const ld = loadInfo(world); rows.push(`<p class="dim">Total carried: ${fmtKg(ld.kg)}${ld.speed < 1 ? ` · walking at ${Math.round(ld.speed * 100)}% speed` : ""}. Press E, I or Tab for the inventory.</p>`);
    $("tab-carrying").innerHTML = rows.join("") || `<p class="dim">Nothing.</p>`;
  }
  if (tab === "status") $("tab-status").innerHTML = renderStatus();
  if (tab === "history") $("tab-history").innerHTML = world.log.map(l => `<div class="dim">${timeLabel(l.t)} — ${l.who}: ${escapeHtml(U(l.text))}</div>`).join("");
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
// Swap the AI model in game: the 🧠 in the top bar is a menu of every model Ollama has installed
$("aistatus").insertAdjacentHTML("afterend", `<select id="hudModel" title="AI model (swap any time)"></select><span id="kevMark" class="hidden" title="Kev-0.8B double-checks what is possible (F4 to turn off)">⚖️</span>`);
function pickModel(m) { setModel(m); $("modelSel").value = m; $("hudModel").value = m; $("aistatus").textContent = "🧠"; say("sys", `AI model: ${m}. The next thing you try uses it.`); }
$("modelSel").onchange = ev => pickModel(ev.target.value);
$("hudModel").onchange = ev => { pickModel(ev.target.value); ev.target.blur(); };

// ------------------------------------------------------------------ save / load
let saveTimer = 0;
function persist() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(world));
  saveKnown();
  if (DESERT) return; // the desert keeps its save in the browser; saves/save.json is the sea game's
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fetch("/api/save", { method: "POST", body: JSON.stringify(world, null, 2) }).catch(() => {}), 500);
}
async function loadSave() {
  if (!DESERT) try { const r = await fetch("/api/load"); if (r.ok) { const w = await r.json(); if (w.save_format === 1) return w; } } catch {}
  try { const w = JSON.parse(localStorage.getItem(SAVE_KEY)); if (w?.save_format === 1 && (w.scenario || "sea") === SCEN) return w; } catch {}
  return null;
}
function newGame() {
  for (const s of sprites.values()) s.removeFromParent(); sprites.clear();
  if (desertView) { desertView.dispose?.(); }
  world = DESERT ? newDesertWorld() : newWorld();
  mergeKnown(world); // a new world still knows what you learned
  if (DESERT) { for (const ch of desertView?.chunks.values() || []) { scene.remove(ch.mesh); if (ch.feats) scene.remove(ch.feats); } if (desertView?.road) scene.remove(desertView.road); for (const b of desertView?.beams || []) scene.remove(b); desertView = null; }
  addLog(world, "world", ISLAND ? "Salt water in your mouth. You drag yourself out of the surf onto white sand, still in a torn life jacket. The ship is gone. A few steps along the sand, the orange life raft that carried you here lies half-deflated in the wash. Palms lean over the beach, jungle climbs a green hill behind them, and the sea is empty to the horizon. Nobody knows you are here. Water first, then shade, then something a passing ship could see. (📜 / M: your map)" : DESERT ? "You wake up face-down in hot sand. Your head pounds. Rolling desert in every direction - Joshua trees, cactus, rocks. No car, no road, no one. Someone left you here. A crumpled water bottle lies beside you. (📜 / M: your map)" : "You wake up in a small boat. Water in every direction. You don't remember how you got here. Your mouth is dry.");
  lastVersion = -1; persist(); renderLog();
}

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
const loadCache = {};
let idleAcc = 0;
const REAL_SECONDS_PER_GAME_MINUTE = 4;
const skyDay = new THREE.Color(DESERT ? 0xc9dbe8 : 0x9cc6e6), skyNight = new THREE.Color(0x05080f), skyStorm = new THREE.Color(0x4a5560);
// Desert sky: deep blue overhead fading to a dusty, pale haze at the horizon, like real desert air.
// Island sky: clear tropical blue to a bright humid horizon, a sun glow, and soft drifting cumulus.
const hazeDay = new THREE.Color(ISLAND ? 0xd9eef3 : 0xe6dac4), skyHigh = new THREE.Color(ISLAND ? 0x3d82c8 : 0x7fa9d6), hazeTmp = new THREE.Vector3();
const hazeDome = DESERT ? new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uTop: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.2).normalize() },
    uCloud: { value: ISLAND ? 0.45 : 0 }, uTime: { value: 0 }, uDay: { value: 1 } },
  vertexShader: `varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHaze; uniform vec3 uSun; uniform float uCloud, uTime, uDay; varying vec3 vDir;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += vn(p) * a; p = p * 2.03 + 7.1; a *= 0.5; } return s; }
    void main() { vec3 d = normalize(vDir); float h = smoothstep(-0.03, 0.32, d.y); vec3 c = mix(uHaze, uTop, pow(h, 0.7));
      float sd = max(dot(d, normalize(uSun)), 0.0);
      c += vec3(1.0, 0.92, 0.75) * (pow(sd, 8.0) * 0.18 + pow(sd, 400.0) * 1.2) * uDay; // sun glow and disc
      if (uCloud > 0.0 && d.y > 0.0) { vec2 uv = d.xz / (d.y + 0.12) * 1.4 + vec2(uTime * 0.004, uTime * 0.0015);
        float n = fbm(uv), cov = smoothstep(1.0 - uCloud, 1.05 - uCloud * 0.55, n) * smoothstep(0.0, 0.18, d.y);
        vec3 lit = mix(vec3(0.72, 0.76, 0.82), vec3(1.0), smoothstep(0.35, 0.8, fbm(uv * 1.7 + 3.0))) * mix(0.25, 1.0, uDay);
        c = mix(c, lit + vec3(0.12, 0.1, 0.06) * pow(sd, 6.0) * uDay, cov * 0.9); }
      gl_FragColor = vec4(c, 1.0); }`,
})) : null;
if (hazeDome) { hazeDome.renderOrder = -1; hazeDome.frustumCulled = false; scene.add(hazeDome); }

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  if (!world) return;
  renderCoords();
  if (flights.length) stepShots(dt);
  if (ISLAND && soundOn && (islandMixT -= dt) < 0) { // how close is the water? the surf gets louder as you walk down to it
    islandMixT = 0.6; const [px, , pz] = world.player.pos; let near = 99;
    for (const r of [4, 8, 14, 22, 34, 50, 75]) { for (let k = 0; k < 12; k++) if (heightAt(world.seed, px + Math.cos(k * 0.5236) * r, pz + Math.sin(k * 0.5236) * r) < 0) { near = r; break; } if (near < 99) break; }
    const hr = (world.time_min % 1440) / 60;
    setIslandMix(Math.max(0, Math.min(1, 1 - (near - 4) / 70)), Math.max(0, Math.min(1, Math.sin(((hr - 6) / 12.5) * Math.PI) * 1.5)));
  }

  if (!(t - (loadCache.t ?? -9) < 0.5)) { loadCache.t = t; loadCache.v = loadInfo(world); loadCache.g = gearEffects(world); } // carried weight slows you (checked twice a second)
  // walk inside the boat
  const speed = 1.4 * dt * abilities(world).move_speed * (loadCache.v?.speed ?? 1), fwd = (keys.KeyW || run.latched ? 1 : 0) - (keys.KeyS ? 1 : 0), side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  if (!typing() && (fwd || side) && world.player.posture && world.player.posture !== "standing") { world.player.posture = "standing"; say("sys", "You stand up."); }
  if (!typing() && !invOpen() && (fwd || side) && !(DESERT && desertMapOpen())) {
    const p = world.player.pos;
    if (DESERT) { // walk the desert: no edge. Shift = hurry (costs more water)

      // like a block game: hold Ctrl (or double-tap W) = hurry (costs more water), Shift = crouch (slow and low)
      const sprint = run.latched || run.on && keys.KeyW, crouch = keys.ShiftLeft || keys.ShiftRight;
      const len = Math.hypot(fwd, side) || 1, sp = (crouch ? 0.6 : sprint ? 3.2 * (loadCache.g?.sprint ?? 1) : 1.5) * dt * abilities(world).move_speed * loadCache.v.speed;
      const dx = (Math.cos(yaw) * side - Math.sin(yaw) * fwd) / len * sp, dz = (-Math.sin(yaw) * side - Math.cos(yaw) * fwd) / len * sp;
      // the island: you can wade out to about chest depth, no further (swimming isn't in the game yet)
      if (ISLAND && heightAt(world.seed, p[0] + dx, p[2] + dz) < -1.1 && heightAt(world.seed, p[0] + dx, p[2] + dz) < heightAt(world.seed, p[0], p[2])) { if (!(t - (wadeMsg.t ?? -9) < 6)) { wadeMsg.t = t; say("sys", "The water gets too deep here - you'd have to swim, and the current pulls hard past the reef."); } }
      else { p[0] += dx; p[2] += dz; }
      world.player.walk_m = (world.player.walk_m || 0) + Math.hypot(dx, dz) * (sprint ? 1.8 : 1);
    } else {
      const crouch = keys.ShiftLeft || keys.ShiftRight, k = crouch ? 0.45 : 1;
      p[0] += (Math.cos(yaw) * side - Math.sin(yaw) * fwd) * speed * k;
      p[2] += (-Math.sin(yaw) * side - Math.cos(yaw) * fwd) * speed * k;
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
    desertView?.faceCamera(rig.position);
  } else
  rig.position.set(world.player.pos[0], 0.1, world.player.pos[2]);
  // Space = jump (a little gravity sim on top of the eye height); Shift = crouch
  if (jump.v || jump.y > 0) { jump.y = Math.max(0, jump.y + jump.v * dt); jump.v = jump.y > 0 ? jump.v - 9.8 * dt : 0; }
  const crouching = (keys.ShiftLeft || keys.ShiftRight) && !typing() && !invOpen();
  const eyeY = ({ sitting: 1.0, floor: 0.75 }[world.player.posture] ?? (crouching ? 1.05 : 1.55)) + jump.y;
  camera.position.y += (eyeY - camera.position.y) * Math.min(1, dt * (jump.y > 0 ? 30 : 8));
  animateUse(dt); animateFires(t);
  kick *= Math.exp(-dt * 9); camera.rotation.set(pitch + kick, yaw, 0, "YXZ"); // recoil settles back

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
  if (hazeDome) { // desert: dust and heat haze - the far ground and the bottom of the sky melt into one pale band
    const haze = sky.clone().lerp(hazeDay, 0.6 * dayAmt);
    hazeDome.material.uniforms.uTop.value.copy(sky).lerp(skyHigh, (ISLAND ? 0.85 : 0.5) * dayAmt); hazeDome.material.uniforms.uHaze.value.copy(haze);
    scene.fog.color.copy(haze); scene.fog.near = 12 * abilities(world).sight; scene.fog.far = 250 * abilities(world).sight;
    hazeDome.position.copy(camera.getWorldPosition(hazeTmp));
    if (ISLAND) { const u = hazeDome.material.uniforms; u.uTime.value = t; u.uDay.value = dayAmt; u.uSun.value.copy(sun.position).normalize();
      u.uCloud.value = { clear: 0.3, cloudy: 0.55, rain: 0.85, storm: 0.95 }[world.env.weather] ?? 0.45;
      scene.fog.near = 50 * abilities(world).sight; scene.fog.far = 380 * abilities(world).sight; }
  }
  sun.intensity = 0.1 + 1.5 * dayAmt; hemi.intensity = 0.15 + 0.85 * dayAmt;
  if (ISLAND) { // the sun crosses the sky: low and golden at dawn and dusk, white and high at noon; warm light bounces off the sand
    const a = ((h - 6) / 12) * Math.PI, el = Math.max(0.05, Math.sin(a));
    sun.position.set(Math.cos(a) * 80, el * 90 + 4, -30); sun.color.setRGB(1, 0.78 + 0.22 * el, 0.6 + 0.4 * el);
    hemi.color.setHex(0xd6ecff); hemi.groundColor.setHex(0x9a8562);
  }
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
  { const want = busy || imageBusy(); if (want !== lightMode) { lightMode = want; resize(); } }
  renderer.render(scene, camera);
}

// ------------------------------------------------------------------ item descriptions (hover / look)
function describe(e) {
  const bits = [];
  if (e.desc) bits.push(U(e.desc));
  if (e.contents?.length) bits.push("Contains: " + e.contents.map(c => U(`${Math.round(c.amount)} ${c.unit} ${c.substance.replace("_", " ")}`)).join(", ") + ".");
  else if (e.tags?.includes("container")) bits.push("Empty.");
  const cond = e.condition >= 90 ? "good" : e.condition >= 60 ? "worn" : e.condition >= 30 ? "damaged" : "badly damaged";
  bits.push(`Condition: ${cond} (${e.condition}%) · ${fmtMass(e.mass_g)}` +
    (e.quality != null && e.made_from ? ` · works ${e.quality >= 0.7 ? "well" : e.quality >= 0.4 ? "okay" : "poorly"}` : ""));
  if (e.effects) bits.push(`✨ ${e.effects.note ? e.effects.note + " - " : ""}${effectText(e)}.`);
  if (e.timer) { const m = e.timer.left, when = m >= 2880 ? `about ${Math.round(m / 1440)} days` : m >= 120 ? `about ${Math.round(m / 60)} hours` : `${m} min`; bits.push(e.timer.then ? `Becomes ${e.timer.then} in ${when}.` : `Gone in ${when}.`); }
  const uses = world.toolUses?.[e.name] || e.uses;
  if (uses?.length) bits.push(`Handles like: ${toolClass(e)}. Known uses: ${uses.map(u => `${u.label || `${u.verb === "throw" ? "thrown at" : "swung at"} ${u.target}`} → ${u.result} (${u.seconds ?? 1}s${u.wear ? `, -${u.wear}% condition` : ""})`).join("; ")}.`);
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
    <p class="dim">🎒 Carrying ${fmtKg(loadInfo(world).kg)}${loadInfo(world).speed < 1 ? ` (walking at ${Math.round(loadInfo(world).speed * 100)}% speed)` : ""}</p>
    <p class="dim">Body temp ${fmtTemp(v.body_temp_c)}${f ? ` · 🎣 line in the water${f.hooked_at != null ? " - SOMETHING'S ON IT" : ""}` : ""}</p>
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
// "set water 50", "set health to 30", "set left arm 0, fatigue 80": set stats straight away, no AI
const STAT_ALIAS = { water: "hydration", thirst: "hydration", hydration: "hydration", food: "energy", hunger: "energy", energy: "energy", fatigue: "fatigue",
  tired: "fatigue", tiredness: "fatigue", sleep: "fatigue", sunburn: "sunburn", burn: "sunburn", nausea: "nausea", sick: "nausea", intoxication: "intoxication",
  drunk: "intoxication", temp: "body_temp_c", temperature: "body_temp_c", "body temp": "body_temp_c" };
function setStats(text) {
  const parts = text.replace(/^\s*(set|make)\s+/i, "").split(/\s*(?:,|\band\b)\s*/i).filter(Boolean), done = [];
  if (!/^\s*(set|make)\b/i.test(text) && !/^\s*[a-z ]+\s*(?:=|to)?\s*-?\d/i.test(text)) return false;
  for (const s of parts) {
    const m = s.match(/^(?:my\s+)?([a-z _]+?)\s*(?:to|=|at)?\s*(-?\d+(?:\.\d+)?)\s*%?$/i); if (!m) return false;
    const name = m[1].trim().toLowerCase().replace(/_/g, " "), val = Number(m[2]), v = world.player.vitals, b = world.player.body;
    const part = Object.keys(b).find(k => k.replace(/_/g, " ") === name);
    if (STAT_ALIAS[name]) { const k = STAT_ALIAS[name]; v[k] = k === "body_temp_c" ? val : Math.max(0, Math.min(100, val)); done.push(`${k} ${v[k]}`); }
    else if (part) { b[part] = Math.max(0, Math.min(100, val)); done.push(`${name} ${b[part]}`); }
    else if (/^(health|body|hp|all body|whole body)$/.test(name)) { for (const k in b) b[k] = Math.max(0, Math.min(100, val)); done.push(`every body part ${val}`); }
    else return false;
  }
  if (!done.length) return false;
  setStats.last = "Set: " + done.join(", ") + "."; updateHud?.(); return true;
}
// what you've learned (tool uses, crafts, cheat spawns) is kept apart from the world, so a new world still knows it
const KNOWN_KEY = `adrift_known_${SCEN}`;
const known = (() => { try { return JSON.parse(localStorage.getItem(KNOWN_KEY)) || {}; } catch { return {}; } })();
const devCache = (known.dev ||= {});
function saveKnown() {
  if (world) { known.toolUses = world.toolUses || {}; known.toolDefault = world.toolDefault || {}; known.recipes = world.recipes || []; }
  try { localStorage.setItem(KNOWN_KEY, JSON.stringify(known)); } catch {}
}
function mergeKnown(w) {
  const uses = (w.toolUses ||= {});
  for (const [tool, list] of Object.entries(known.toolUses || {})) {
    const mine = (uses[tool] ||= []);
    for (const u of list) if (!mine.some(x => x.target === u.target && norm(x.label) === norm(u.label))) mine.push(u);
  }
  w.toolDefault = { ...(known.toolDefault || {}), ...(w.toolDefault || {}) };
  const rec = (w.recipes ||= []);
  for (const r of known.recipes || []) if (!rec.some(x => x.key === r.key && x.outputs.join() === r.outputs.join())) rec.push(r);
}
// cheat console history: ↑ / ↓ in the box, or click one
const devHist = (known.devHist ||= []);
let devHistIdx = -1;
function renderDevHist() {
  let el = $("devHist"); if (!el) { el = document.createElement("div"); el.id = "devHist"; $("devForm").after(el); }
  el.innerHTML = devHist.slice(-12).reverse().map(t => `<button type="button" data-dev="${escapeHtml(t)}"${devCache[norm(t)] ? ' title="remembered - runs with no AI"' : ""}>${devCache[norm(t)] ? "⚡ " : ""}${escapeHtml(t)}</button>`).join("");
}
document.addEventListener("click", ev => { const b = ev.target.closest?.("#devHist [data-dev]"); if (!b) return; $("devInput").value = b.dataset.dev; $("devInput").focus(); if (ev.detail >= 2 || ev.shiftKey) $("devForm").requestSubmit(); });
document.addEventListener("dblclick", ev => { const b = ev.target.closest?.("#devHist [data-dev]"); if (b) { $("devInput").value = b.dataset.dev; $("devForm").requestSubmit(); } });
$("devInput").addEventListener("keydown", ev => {
  if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return; ev.preventDefault();
  devHistIdx = ev.key === "ArrowUp" ? Math.min(devHist.length - 1, devHistIdx + 1) : Math.max(-1, devHistIdx - 1);
  $("devInput").value = devHistIdx < 0 ? "" : devHist[devHist.length - 1 - devHistIdx];
});
renderDevHist();
$("devForm").addEventListener("submit", async ev => {
  ev.preventDefault();
  const text = $("devInput").value.trim(); if (!text) return;
  $("devInput").value = "";
  devLog("> " + text); devHistIdx = -1; { const i = devHist.indexOf(text); if (i >= 0) devHist.splice(i, 1); devHist.push(text); if (devHist.length > 60) devHist.shift(); saveKnown(); }
  const [cmd, ...rest] = text.split(/\s+/), arg = rest.join(" ");
  const v = world.player.vitals;
  const quick = {
    help: () => "Quick commands: set <stat> <0-100> (water, food, fatigue, sunburn, nausea, drunk, health, left arm ...; several with commas) · heal · water · food · rest · time <+minutes> · weather <clear|cloudy|rain|storm> · ship · debris · island · god · kill · clear\nAnything else goes to the AI with NO realism check, e.g. 'give me a knife', 'spawn a fishing rod in the boat', 'hurt my left hand badly'.",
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
    else if (setStats(text)) devLog(setStats.last);
    else if (devCache[norm(text)]) {
      // the same spawn command as before: make it again straight away, no AI
      const c = devCache[norm(text)], before = new Set(Object.keys(world.entities));
      const res = applyProposal(world, structuredClone(c.p), text, { cheat: true });
      for (const id of Object.keys(world.entities)) if (!before.has(id)) applyMadeProps(world.entities[id], c.props?.[norm(world.entities[id].name)], true);
      devLog("(remembered - no AI)\n" + ([...res.lines, ...res.changes].join("\n") || "(nothing changed)"));
      addLog(world, "sys", `[dev] ${text}`); if (res.changes.length) addLog(world, "chg", res.changes.join("   ·   "));
    }
    else {
      devLog("…asking the AI (no realism checks)");
      const p = await devPropose(aiContext(world, target), text);
      const before = new Set(Object.keys(world.entities)), nameBefore = Object.fromEntries(Object.values(world.entities).map(e => [e.id, e.name]));
      const res = applyProposal(world, structuredClone(p), text, { cheat: true });
      const fresh = Object.keys(world.entities).filter(id => !before.has(id) || (p.modify || []).some(m => m.id === id && m.name && norm(m.name) !== norm(nameBefore[id] || "")));
      const rec = {};
      if (fresh.length) { devLog("…working out its real size, weight and effects"); await classifyNew(fresh, rec, true); devLog(fresh.map(id => world.entities[id]).filter(Boolean).map(e => `${e.name}: ${fmtMass(e.mass_g)}${e.size_m ? `, ${e.size_m} m` : ""}${e.effects ? " · " + effectText(e) : ""}`).join("\n")); }
      devLog([...res.lines, ...res.changes].join("\n") || "(nothing changed)");
      // a pure spawn ("give me magic speed boots") is remembered: the same command later makes it again with no AI
      if ((p.create || []).length && /\b(give|spawn|make|create|add|summon|drop|put|need|want|get)\b/i.test(text)) { // keep only what it made: the same command makes the same things again
        devCache[norm(text)] = { p: { verdict: "success", narration: p.narration || "", create: p.create.map(c => ({ ...c, from: [], container: "" })) }, props: rec.props || {} }; saveKnown();
      }
      addLog(world, "sys", `[dev] ${text}`);
      if (res.changes.length) addLog(world, "chg", res.changes.join("   ·   "));
    }
  } catch (err) { devLog("error: " + err.message); }
  world.version++; renderLog(); persist(); renderDevHist();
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
function playUseAnim(hand, kind, dur) { useAnim = { hand, kind, t: 0, dur: dur || (kind === "drink" ? 1.6 : 1.3) }; if (kind === "eat" || kind === "drink") sfx(kind === "drink" ? "gulp" : "crunch"); }
function animateUse(dt) {
  for (const hand of ["left", "right"]) {
    const s = handSprites[hand]; if (!s) continue;
    const home = [hand === "left" ? -0.32 : 0.32, -0.28, -0.6];
    if (useAnim && useAnim.hand === hand) {
      useAnim.t += dt;
      const k = Math.min(1, useAnim.t / 0.25) * Math.min(1, Math.max(0, (useAnim.dur - useAnim.t) / 0.25));
      if (useAnim.kind === "swing" || useAnim.kind === "throw") { // wind up and strike, over and over for longer actions
        const ph = (useAnim.t % 0.7) / 0.7, arc = ph < 0.55 ? -Math.sin(ph / 0.55 * Math.PI / 2) : -1 + Math.sin((ph - 0.55) / 0.45 * Math.PI / 2) * 2.2;
        s.position.set(home[0] + 0.05 * arc * k, home[1] - 0.12 * arc * k, home[2] - 0.12 * Math.max(0, arc) * k); s.material.rotation = -0.9 * arc * k;
        if (useAnim.t >= useAnim.dur) { useAnim = null; s.position.set(...home); s.material.rotation = 0; }
        continue;
      }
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
window.adrift = { get world() { return world; }, set world(w) { world = w; lastVersion = -1; }, look(y, p) { yaw = y; pitch = p; }, get target() { return target; }, set target(id) { target = id; }, stepShots: dt => stepShots(dt), click: () => interact(false), get flights() { return flights; }, submit, audit, traces };

// ------------------------------------------------------------------ boot
(async function boot() {
  loadEmojiIndex();
  if (DESERT) { initDesertMap(() => world); $("mapBtn").onclick = () => openDesertMap(); }
  world = await loadSave();
  if (world) { migrateWorld(world); mergeKnown(world); for (const e of Object.values(world.entities)) if (!e.effects && /magic|enchant/i.test(e.name)) { const fx = magicBoost(e, {}); if (EFFECT_KEYS.some(k => fx[k])) e.effects = { when: /boot|shoe|sandal|hat|cloak|ring|amulet|belt|glove|goggle|glasses|cape|vest|suit/i.test(e.name) ? "worn" : "held", note: "magic", ...fx }; if (e.fixed && e.mass_g < 30000 && !e.feature) { e.fixed = false; delete e.immovable; } } }
  if (!world) newGame();
  renderLog(); syncScene(); checkEnd();
  frame();
  try {
    const s = await getStatus();
    const hw = s.hardware;
    $("hwInfo").textContent = `${hw.cpu} · ${hw.ramGB} GB RAM · ${(hw.gpus || []).map(g => `${g.name} ${g.vramGB} GB`).join(", ") || "no GPU"} → recommended: ${s.model} (${s.modelWhy})`;
    whisperAvailable = !!s.whisper; kevState.available = !!s.kev; showKev();
    $("mic").title = whisperAvailable ? "Hold V or click to talk (offline voice)" : "Hold V or click to talk (browser voice: Chrome/Edge, online)";
    const models = s.installedModels || [];
    const opts = [...new Set([modelName, ...models])].map(m => `<option ${m === modelName ? "selected" : ""}>${m}</option>`).join("");
    $("modelSel").innerHTML = opts; $("hudModel").innerHTML = opts; $("hudModel").classList.toggle("hidden", models.length < 1);
    if (!s.ollamaRunning) $("aistatus").textContent = "⚠️ Ollama not running";
    else if (!models.some(m => m === modelName || m === modelName + ":latest")) $("aistatus").textContent = `⚠️ ${modelName} not downloaded`;
    else { $("aistatus").textContent = "🧠"; warmUp(DESERT); }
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
let soundOn = false, seaMood = "", islandMixT = 0, kick = 0;
function startSound() { if (soundOn) return; soundOn = true; audio(); ambience(ISLAND ? "island" : DESERT ? "wind" : "sea"); updateSeaMusic(); setInterval(updateSeaMusic, 5000); }
function updateSeaMusic() {
  const p = world.player, v = p.vitals;
  const mood = !p.alive ? "sad" : p.rescued || world.env.sightings.length ? "hope" : v.hydration < 30 || overallHealth(world) < 40 ? "danger"
    : v.hydration < 50 || v.energy < 30 ? "tense" : isDaylight(world.time_min) ? "calm" : "sad";
  if (mood !== seaMood) { seaMood = mood; music(DESERT ? "desert" : "sea", mood); }
}

// ------------------------------------------------------------------ chat bar extras
// click something you said before to put it back in the bar
$("log").addEventListener("click", ev => {
  const l = ev.target.closest(".line.you"); if (!l || !chatOpen()) return;
  openChat(l.dataset.text); const i = $("cmdInput"); i.setSelectionRange(i.value.length, i.value.length);
});
// Up / Down in the bar: step through what you sent before (like a terminal / block game chat)
const sentHist = { i: -1, draft: "" };
$("cmdInput").addEventListener("keydown", ev => {
  if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
  const said = [...new Set(world.log.filter(l => l.who === "you").map(l => l.text).reverse())];
  if (!said.length) return;
  ev.preventDefault();
  if (sentHist.i === -1) sentHist.draft = ev.target.value;
  sentHist.i = Math.max(-1, Math.min(said.length - 1, sentHist.i + (ev.key === "ArrowUp" ? 1 : -1)));
  ev.target.value = sentHist.i === -1 ? sentHist.draft : said[sentHist.i];
  ev.target.setSelectionRange(ev.target.value.length, ev.target.value.length); renderSuggest();
});
$("cmdInput").addEventListener("focus", () => { sentHist.i = -1; });

// ------------------------------------------------------------------ stat change popups (top right)
// Each vital is watched; once it has moved by a whole point a card pops in: green growing for good, red shrinking for bad,
// with the new value and the +n / -n. Changes to the same stat within a moment add up on the same card.
const STATS = { hydration: ["💧", "Hydration", 1, "%"], energy: ["⚡", "Energy", 1, "%"], fatigue: ["😴", "Fatigue", -1, "%"], body_temp_c: ["🌡️", "Body temp", 0, "°C"],
  sunburn: ["☀️", "Sunburn", -1, "%"], nausea: ["🤢", "Nausea", -1, "%"], intoxication: ["🥴", "Intoxication", -1, "%"] };
const statSeen = {}, statCards = {};
let statWorld = null;
function watchStats() {
  const v = world.player?.vitals; if (!v) return;
  if (statWorld !== world) { statWorld = world; for (const k in STATS) statSeen[k] = v[k]; return; } // new game / load: no popups for the starting values
  for (const [k, [icon, label, dir, unit]] of Object.entries(STATS)) {
    if (typeof v[k] !== "number") continue;
    const step = k === "body_temp_c" ? 0.1 : 1, d = v[k] - statSeen[k];
    if (Math.abs(d) < step) continue;
    const shown = k === "body_temp_c" ? Math.round(d * 10) / 10 : Math.trunc(d);
    statSeen[k] += shown;
    const good = dir ? Math.sign(shown) === dir : Math.abs(v[k] - 37) < Math.abs(v[k] - shown - 37);
    let c = statCards[k];
    if (c && performance.now() - c.t < 2500) { c.total += shown; c.t = performance.now(); }
    else { c = statCards[k] = { total: shown, t: performance.now(), el: document.createElement("div") }; $("statPops").prepend(c.el); }
    const g = dir ? Math.sign(c.total) === dir : good;
    const n = k === "body_temp_c" ? c.total.toFixed(1) : c.total;
    c.el.className = `statPop ${g ? "good" : "bad"}`; void c.el.offsetWidth; c.el.classList.add("pop");
    c.el.innerHTML = `<span class="i">${icon}</span><span class="l">${label} <b>${k === "body_temp_c" ? fmtTemp(v[k]) : Math.round(v[k]) + unit}</b></span><span class="d">${c.total > 0 ? "+" : ""}${k === "body_temp_c" ? tempDelta(c.total) + "°" : n}</span><span class="bar"><i style="width:${k === "body_temp_c" ? Math.max(0, Math.min(100, (v[k] - 33) * 20)) : Math.max(0, Math.min(100, v[k]))}%"></i></span>`;
    clearTimeout(c.timer); const el = c.el;
    c.timer = setTimeout(() => { el.classList.add("gone"); setTimeout(() => el.remove(), 500); if (statCards[k]?.el === el) delete statCards[k]; }, 3500);
  }
}
document.body.insertAdjacentHTML("beforeend", `<div id="statPops"></div>`);
setInterval(watchStats, 250);

// Ctrl = sprint, but Ctrl+W closes a browser tab: ask before leaving while you play (the game is saved either way)
addEventListener("beforeunload", ev => { if (world.player?.alive && !world.player.rescued && run.lastCtrl && performance.now() - run.lastCtrl < 5000) { ev.preventDefault(); ev.returnValue = ""; } });
addEventListener("keydown", ev => { if (ev.ctrlKey) run.lastCtrl = performance.now(); }, true);

// holding an item on the cursor and clicking outside the inventory window: drop it on the ground
addEventListener("mousedown", ev => {
  if (!invOpen() || !inv.held || ev.button !== 0 || ev.target.closest("#inv")) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const id = inv.held; inv.held = null; $("invCursor").innerHTML = "";
  if (world.entities[id]?.place.kind !== "boat") invMove(id, { to: "boat" }); else renderInv();
  if (!$("invMsg").textContent) $("invMsg").textContent = DESERT ? "You drop it on the sand." : "You put it down.";
}, true);
// Settings: US / metric units
$("unitsToggle").checked = units.imperial;
$("unitsToggle").onchange = ev => { setUnits(ev.target.checked); renderLog(); renderMenu(); world.version++; if (DESERT) drawDesertMap(yaw || 0.0001); };

// ------------------------------------------------------------------ save backups (Settings)
// Save As window (pick where it goes), a dated copy in saves\backups, load from a file, open the folder in Explorer.
const saveName = () => `adrift-${SCEN}-day${Math.floor(world.time_min / 1440) + 1}-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-")}.json`;
$("saveBackup").onclick = async () => {
  const text = JSON.stringify(world, null, 2), msg = $("saveMsg");
  let folderCopy = null;
  try { folderCopy = await (await fetch(`/api/backup?scenario=${SCEN}`, { method: "POST", body: text })).json(); } catch {}
  try {
    if (window.showSaveFilePicker) {
      const h = await showSaveFilePicker({ suggestedName: saveName(), types: [{ description: "Adrift save", accept: { "application/json": [".json"] } }] });
      const s = await h.createWritable(); await s.write(text); await s.close();
      msg.textContent = `Saved as ${h.name}${folderCopy?.path ? " (a copy is also in the save folder)" : ""}.`;
    } else {
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = saveName(); a.click();
      msg.textContent = folderCopy?.path ? `Saved to ${folderCopy.path}` : "Saved.";
    }
  } catch (e) { msg.textContent = e.name === "AbortError" ? (folderCopy?.path ? `Copy saved to ${folderCopy.path}` : "Cancelled.") : "Couldn't save: " + e.message; }
};
async function readSaveFile() {
  if (window.showOpenFilePicker) { const [h] = await showOpenFilePicker({ types: [{ description: "Adrift save", accept: { "application/json": [".json"] } }] }); return (await h.getFile()).text(); }
  return new Promise((res, rej) => { const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = () => i.files[0] ? i.files[0].text().then(res) : rej(new Error("no file")); i.click(); });
}
$("loadBackup").onclick = async () => {
  const msg = $("saveMsg");
  try {
    const w = JSON.parse(await readSaveFile());
    if (w?.save_format !== 1) throw new Error("that isn't an Adrift save");
    if ((w.scenario || "sea") !== SCEN) throw new Error(`that save is from the ${w.scenario || "sea"} game - open that one first`);
    if (!confirm("Load this save? Your current game will be replaced (save a backup first if you want to keep it).")) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(w));
    if (!DESERT) await fetch("/api/save", { method: "POST", body: JSON.stringify(w, null, 2) }).catch(() => {});
    location.reload();
  } catch (e) { if (e.name !== "AbortError") msg.textContent = "Couldn't load: " + e.message; }
};
$("showSaves").onclick = async () => {
  try { const r = await (await fetch("/api/reveal")).json(); $("saveMsg").textContent = `Opened ${r.path}`; }
  catch { $("saveMsg").textContent = "Start the game with the launcher (start.bat) to open the folder."; }
};

// ------------------------------------------------------------------ keep the browser out of the way
// Browsers only let a page keep Ctrl+W / Ctrl+T / Ctrl+N in fullscreen with "keyboard lock", so clicking into the
// game goes fullscreen (Settings can turn that off). The browser's own "hold Esc to exit" notice can't be hidden.
const fsOn = () => localStorage.getItem("adrift_fullscreen") !== "0";
function goFullscreen() {
  if (!fsOn() || document.fullscreenElement) return;
  document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
}
addEventListener("fullscreenchange", () => {
  try { if (document.fullscreenElement) navigator.keyboard?.lock?.()?.catch(() => {}); else navigator.keyboard?.unlock?.(); } catch {}
});
if ($("fsToggle")) { $("fsToggle").checked = fsOn(); $("fsToggle").onchange = ev => { localStorage.setItem("adrift_fullscreen", ev.target.checked ? "1" : "0"); if (!ev.target.checked && document.fullscreenElement) document.exitFullscreen(); }; }
// browser shortcuts (bookmark, save page, print, find, history, reload...) do nothing while you play
const editable = el => el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
addEventListener("keydown", ev => {
  const k = ev.key.toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && !(editable(document.activeElement) && ["a", "c", "v", "x", "z", "y"].includes(k))) ev.preventDefault();
  if (["F1", "F5", "F6", "F7", "F10", "F12"].includes(ev.key) && !ev.ctrlKey && ev.key !== "F12") ev.preventDefault();
  if (ev.altKey && ["ArrowLeft", "ArrowRight", "Home"].includes(ev.key)) ev.preventDefault();
}, true);
// mouse back / forward buttons don't leave the game; right-click menu only where there is text to copy
for (const t of ["mouseup", "mousedown", "auxclick"]) addEventListener(t, ev => { if (ev.button === 3 || ev.button === 4) ev.preventDefault(); }, true);
history.pushState({ adrift: 1 }, ""); addEventListener("popstate", () => history.pushState({ adrift: 1 }, ""));
addEventListener("contextmenu", ev => { if (!ev.target.closest("#log, #tab-history, input, textarea")) ev.preventDefault(); });
// with the keyboard locked the browser no longer frees the mouse on Esc - do it ourselves
addEventListener("keydown", ev => { if (ev.key === "Escape" && document.fullscreenElement && document.pointerLockElement) document.exitPointerLock(); });

// ------------------------------------------------------------------ cracks on what you're working on (like a block game)
// Ten stages of cracks drawn once; while a known tool use plays out they spread over the spot you're hitting.
const CRACKS = (() => {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7), paths = [];
  for (let i = 0; i < 16; i++) { const p = [[64, 64]]; let a = rnd() * 6.28, x = 64, y = 64; for (let j = 0; j < 7; j++) { a += (rnd() - 0.5) * 1.3; const l = 5 + rnd() * 7; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y]); } paths.push(p); }
  return Array.from({ length: 10 }, (_, stage) => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.lineCap = "round"; g.lineJoin = "round";
    for (const [n, p] of paths.entries()) {
      if (n > (stage + 1) * 1.6) break;
      const len = Math.max(2, Math.round(p.length * Math.min(1, (stage + 1) / 7)));
      for (const [w, col] of [[4, "#0007"], [1.6, "#000d"]]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(...p[0]); for (let k = 1; k < len; k++) g.lineTo(...p[k]); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  });
})();
const crackSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: CRACKS[0], transparent: true, depthTest: false, depthWrite: false }));
crackSprite.renderOrder = 999; crackSprite.visible = false; scene.add(crackSprite);
let crack = null;
function startCracks(seconds) {
  if (!targetPoint) return;
  const toCam = camera.getWorldPosition(new THREE.Vector3()).sub(targetPoint).normalize();
  crackSprite.position.copy(targetPoint).addScaledVector(toCam, 0.04);
  crackSprite.scale.setScalar(0.55); crackSprite.material.rotation = Math.random() * 6.28;
  crack = { t0: performance.now(), ms: seconds * 1000 }; crackSprite.visible = true;
}
function stopCracks() { crack = null; crackSprite.visible = false; }
(function crackLoop() {
  if (crack) { const k = Math.min(9, Math.floor((performance.now() - crack.t0) / crack.ms * 10)); crackSprite.material.map = CRACKS[k]; }
  requestAnimationFrame(crackLoop);
})();

// ------------------------------------------------------------------ Settings: pictures
{
  const tg = $("bgModelToggle"), msg = $("imgMsg");
  if (tg) { tg.checked = bgModel.on; tg.addEventListener("change", () => bgModel.set(tg.checked)); }
  $("resetImages")?.addEventListener("click", async () => {
    if (!confirm("Forget every generated picture (items, trees, rocks)? New ones are made as you come across things.")) return;
    try { await resetImages(); msg.textContent = "Done - reloading…"; persist(); setTimeout(() => location.reload(), 400); }
    catch (e) { msg.textContent = e.message; }
  });
}

// ------------------------------------------------------------------ crafting (2x2 grid + crafting book)
// Put things in the grid and press Craft: the AI decides what (if anything) they make. A craft that worked is learned
// as a recipe (by the names of what went in), and the book lists every recipe; the ones you have everything for can
// be made at once, with no AI call.
const craftKey = names => names.map(norm).sort().join(" + ");
function recipeHave(r) { // ids of things you have now for each input, or null
  const reach = [...reachableIds(world)].map(id => world.entities[id]).filter(e => e && !e.fixed), used = new Set(), out = [];
  for (const n of r.inputs) { const e = reach.find(x => !used.has(x.id) && norm(x.name) === norm(n)); if (!e) return null; used.add(e.id); out.push(e.id); }
  return out;
}
const recipeReady = r => !!recipeHave(r);
let craftNow = null; // the ids in the grid while their craft is with the AI
function learnRecipe(ids, text, proposal, res) {
  if (!res.ok) return "(That didn't make anything.)";
  const made = (proposal.create || []).filter(c => (c.from || []).some(id => ids.includes(id)) || !(c.from || []).length);
  if (!made.length) return "(Nothing was made from those, so there's nothing to learn.)";
  const inside = id => ids.includes(id) || id === "ground_sand";
  const p = structuredClone(proposal);
  p.move = (p.move || []).filter(m => inside(m.id) || made.some(c => c.name === m.id)); p.consume = (p.consume || []).filter(inside);
  p.modify = (p.modify || []).filter(m => inside(m.id)); p.ingest = []; p.fill = []; p.body = [];
  p.create = made.map(c => ({ ...c, from: (c.from || []).filter(inside) }));
  const inputs = ids.map(id => world.entities[id]?.name || namesBefore[id]).filter(Boolean);
  const names = {}; for (const id of idsIn(p)) names[id] = world.entities[id]?.name || namesBefore[id];
  for (const id of ids) names[id] ||= namesBefore[id];
  const r = { key: craftKey(inputs), inputs, outputs: made.map(c => c.name), proposal: p, names, text,
    seconds: Math.max(0.6, Math.min(30, Number(proposal.action_seconds) || 3)) };
  world.recipes = (world.recipes || []).filter(x => !(x.key === r.key && x.outputs.join() === r.outputs.join())).concat([r]); // several crafts per set of things
  return `📖 Learned a craft: ${inputs.join(" + ")} → ${r.outputs.join(", ")}. It's in the crafting book now.`;
}
let namesBefore = {};
// the learned crafts for what's in the grid now (order in the grid doesn't matter), and which one is picked
function gridRecipes() {
  const ids = [...new Set(inv.craft.filter(Boolean))]; if (!ids.length) return [];
  const key = craftKey(ids.map(id => world.entities[id].name));
  return (world.recipes || []).filter(r => r.key === key);
}
function pickedRecipe() { const L = gridRecipes(); if (!L.length) return null; inv.pick = ((inv.pick || 0) % L.length + L.length) % L.length; return L[inv.pick]; }
async function craftFromGrid() {
  const ids = [...new Set(inv.craft.filter(Boolean))];
  if (!ids.length) { $("invMsg").textContent = "Put something in the crafting grid first (pick it up, click a grid square)."; return; }
  const names = ids.map(id => world.entities[id].name), want = ($("craftWant")?.value || "").trim();
  const L = gridRecipes();
  // typed what to make: a learned one with that name, else ask the AI for it. Nothing typed: the picked learned one
  const known = want ? L.find(r => r.outputs.some(o => norm(o).includes(norm(want)) || norm(want).includes(norm(o)))) : pickedRecipe();
  if (known) { craftRecipe(known); return; }
  const list = names.map(n => `the ${n}`), all = list.length > 1 ? list.slice(0, -1).join(", ") + " and " + list.at(-1) : list[0];
  const text = want ? `craft: make ${/^(a|an|some|the)\b/i.test(want) ? want : "a " + want} from ${all} (crafting with my hands - only these things are used, they are right here)`
    : `craft: combine ${all} into something useful (crafting with my hands - only these things are used, they are right here)`;
  namesBefore = Object.fromEntries(ids.map(id => [id, world.entities[id].name]));
  craftNow = ids; $("invMsg").textContent = want ? `Working out whether those make ${want}…` : "Working out what those make…";
  const before = new Set(Object.keys(world.entities)), nRec = (world.recipes || []).length;
  try { await submit(text, null, want ? `craft ${want} from ${names.join(" + ")}` : `craft: ${names.join(" + ")}`); } finally { craftNow = null; }
  const made = Object.keys(world.entities).filter(id => !before.has(id) && !world.entities[id].fixed);
  if (made.length && lastSubmitOk) await classifyNew(made, (world.recipes || []).length > nRec || (world.recipes || []).length ? world.recipes.at(-1) : null);
  inv.craft = [null, null, null, null]; inv.want = ""; renderInv();
}
// Known crafts run from a queue with progress bars - no AI: the learned answer is replayed on what you have now
const craftQueue = []; let crafting = false;
function craftRecipe(r) {
  if (!recipeHave(r)) { $("invMsg").textContent = "You don't have everything for that here."; return; }
  craftQueue.push({ r, key: Math.random().toString(36).slice(2) });
  $("invMsg").textContent = craftQueue.length > 1 ? `Queued: ${r.outputs.join(", ")} (${craftQueue.length - 1} ahead).` : "";
  renderInv(); runCraftQueue();
}
async function runCraftQueue() {
  if (crafting) return; crafting = true;
  try {
    while (craftQueue.length) {
      const job = craftQueue[0];
      if (!recipeHave(job.r)) { $("invMsg").textContent = `Skipped ${job.r.outputs.join(", ")}: the parts aren't here any more.`; craftQueue.shift(); renderInv(); continue; }
      job.t0 = performance.now(); job.dur = Math.max(300, job.r.seconds * 1000); renderInv();
      await new Promise(res => setTimeout(res, job.dur));
      while (busy) await new Promise(res => setTimeout(res, 200));
      await doCraft(job.r);
      craftQueue.shift(); renderInv();
    }
  } finally { crafting = false; }
}
async function doCraft(r) {
  const have = recipeHave(r); if (!have) return;
  const map = {};
  // the old input ids -> what you have now, by name, one each
  const oldIds = Object.keys(r.names).filter(id => r.inputs.map(norm).includes(norm(r.names[id]))), used = new Set();
  for (const id of oldIds) { const i = have.findIndex((h, k) => !used.has(k) && norm(world.entities[h].name) === norm(r.names[id])); if (i >= 0) { used.add(i); map[id] = have[i]; } }
  const preset = remapHit({ proposal: r.proposal, names: r.names }, map);
  if (!preset) { $("invMsg").textContent = "You don't have everything for that here."; return; }
  for (const c of preset.create || []) if (!/\b(hole|pit|trench|shelter|lean-to|windbreak|campsite)s?\b/i.test(c.name || "")) c.can_pick_up = true;
  inv.craft = inv.craft.map(id => Object.values(map).includes(id) ? null : id);
  const before = new Set(Object.keys(world.entities));
  await submit(r.text, preset, `craft: ${r.inputs.join(" + ")} → ${r.outputs.join(", ")}`);
  for (const id of Object.keys(world.entities)) if (!before.has(id)) applyMadeProps(world.entities[id], r.props?.[norm(world.entities[id].name)]);
  $("invMsg").textContent = lastSubmitOk ? `Made: ${r.outputs.join(", ")}.` : "That didn't work this time.";
}
function craftQueueHtml() {
  if (!craftQueue.length) return "";
  return `<div id="craftQueue">${craftQueue.map((j, i) => `<div class="qrow"><span>${i ? "⏳" : "🔨"} ${escapeHtml(j.r.outputs.join(", "))}</span><div class="qbar"><div data-q="${j.key}" style="width:${i ? 0 : 2}%"></div></div>${i ? "" : ""}<button data-unq="${j.key}" title="Remove from the queue">×</button></div>`).join("")}</div>`;
}
setInterval(() => { const j = craftQueue[0]; if (!j?.t0) return; const b = document.querySelector(`[data-q="${j.key}"]`); if (b) b.style.width = Math.min(100, (performance.now() - j.t0) / j.dur * 100) + "%"; }, 100);
document.addEventListener("click", ev => { const b = ev.target.closest?.("[data-unq]"); if (!b) return; ev.stopImmediatePropagation(); const i = craftQueue.findIndex(j => j.key === b.dataset.unq); if (i > 0) { craftQueue.splice(i, 1); renderInv(); } }, true);
$("inv").addEventListener("click", ev => {
  const back = ev.target.closest("[data-ingrid]"); if (back && !inv.held) { ev.stopImmediatePropagation(); inv.craft = inv.craft.map(x => x === back.dataset.ingrid ? null : x); renderInv(); return; }
  const cell = ev.target.closest("[data-craft]"), btn = ev.target.closest("button");
  if (cell) {
    ev.stopImmediatePropagation(); const i = Number(cell.dataset.craft);
    if (inv.held) { const e = world.entities[inv.held]; if (e && !e.fixed) { inv.craft = inv.craft.map(x => x === inv.held ? null : x); inv.craft[i] = inv.held; inv.held = null; } }
    else inv.craft[i] = null;
    renderInv(); return;
  }
  if (!btn) return;
  if (btn.id === "craftBtn") { ev.stopImmediatePropagation(); if (!busy) craftFromGrid(); }
  else if (btn.id === "craftClear") { ev.stopImmediatePropagation(); inv.craft = [null, null, null, null]; renderInv(); }
  else if (btn.id === "bookBtn") { ev.stopImmediatePropagation(); inv.book = !inv.book; renderInv(); }
  else if (btn.dataset.recipe != null) { ev.stopImmediatePropagation(); const r = world.recipes?.[Number(btn.dataset.recipe)]; if (r) craftRecipe(r); }
}, true);

// ------------------------------------------------------------------ first use of a tool on a thing: ask what to do
// Left click on something fixed with a tool in hand, when you don't know any use for it yet: a box asks what you
// want to do ("shave the bark off it"). Empty = just swing it. The answer is learned like any other use.
let askFor = null;
function askUse(t) {
  if (busy || !t) return;
  const tool = toolItem();
  askFor = { t: t.id, tool: tool?.id || null, hand: toolHand() };
  $("askUseQ").textContent = tool ? `What do you want to do to the ${t.name} with the ${tool.name}?` : `What do you want to do to the ${t.name}?`;
  $("askUseIn").value = ""; $("askUse").classList.remove("hidden");
  document.exitPointerLock(); setTimeout(() => $("askUseIn").focus(), 0);
}
function closeAsk(relock = true) { if ($("askUse").classList.contains("hidden")) return; $("askUse").classList.add("hidden"); askFor = null; if (relock) lockMouse(); }
$("askUse").addEventListener("submit", ev => {
  ev.preventDefault(); if (!askFor) return;
  const a = askFor, t = world.entities[a.t], tool = a.tool && world.entities[a.tool], said = $("askUseIn").value.trim(); closeAsk();
  if (!t) return;
  if (tool) playUseAnim(a.hand, "swing", 0.7);
  if (!said) { if (tool) submit(useText("hit", tool, t), null, `swing the ${tool.name} at the ${t.name}`); return; }
  submit(tool ? `${said} (the ${tool.name} is in my ${a.hand} hand if it helps; on the ${t.name} I'm looking at)` : `${said} (on the ${t.name} I'm looking at)`, null, said);
});
// Esc, Tab, E (with nothing typed) or clicking anywhere else closes it
$("askUseIn").addEventListener("keydown", ev => {
  ev.stopPropagation();
  if (ev.key === "Escape" || ev.key === "Tab" || (ev.code === "KeyE" && !$("askUseIn").value)) { ev.preventDefault(); closeAsk(); }
});
$("askUseIn").addEventListener("blur", ev => { if (!ev.relatedTarget?.closest?.("#askUse")) closeAsk(false); });
addEventListener("mousedown", ev => { if (!$("askUse").classList.contains("hidden") && !ev.target.closest("#askUse")) closeAsk(false); }, true);
// typing in "what to make": keys stay in the box (E would close the inventory), and the text survives redraws
$("inv").addEventListener("input", ev => { if (ev.target.id === "craftWant") inv.want = ev.target.value; });
$("inv").addEventListener("focusin", ev => { inv.wantFocus = ev.target.id === "craftWant"; });
$("inv").addEventListener("focusout", ev => { if (ev.target.id === "craftWant" && ev.relatedTarget) inv.wantFocus = false; });
$("inv").addEventListener("keydown", ev => { if (ev.target.id !== "craftWant") return; ev.stopPropagation(); if (ev.key === "Enter") { ev.preventDefault(); if (!busy) craftFromGrid(); } }, true);
// right click the grid: the next thing these make
$("inv").addEventListener("contextmenu", ev => {
  if (!ev.target.closest(".craftGrid")) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const n = gridRecipes().length; if (n > 1) { inv.pick = ((inv.pick || 0) + 1) % n; renderInv(); }
  else $("invMsg").textContent = n ? "That's the only thing learned for these so far. Type something else to make, then Craft." : "Nothing learned for these yet. Craft once (or type what to make) and it's learned.";
}, true);

// what a crafted thing is: worn (where), holds things (how many pockets), or a tool - from a short AI call, kept with
// the recipe so crafting it again from the book gives the same thing
// a cheat thing named for what it does ("magic speed boots") does it properly, even if the model was timid
const MAGIC_FX = [[/speed|fast|swift|haste|sprint|running/, { walk: 2.5, sprint: 2.5 }], [/jump|spring|leap|bounc/, { jump: 3 }],
  [/strength|strong|giant|feather|weightless/, { carry: 3 }], [/endless|stamina|endurance|tireless/, { stamina: 3 }],
  [/cool|frost|ice|chill/, { heat: 0.3 }], [/hydrat|water ?saving|camel/, { water: 0.3 }], [/eagle|far ?sight|telescop|night ?vision/, { sight: 2 }]];
function magicBoost(e, fx) {
  if (!/magic|enchant|cursed|cheat|super|mythic|legendary/i.test(e.name)) return fx;
  for (const [re, add] of MAGIC_FX) if (re.test(e.name.toLowerCase())) for (const [k, v] of Object.entries(add)) {
    const cur = Number(fx[k]) || 1; fx[k] = v > 1 ? Math.max(cur, v) : Math.min(cur, v);
  }
  return fx;
}
function applyMadeProps(e, pr, spawned = false) {
  if (!e || !pr) return;
  if (pr.worn_slot) e.worn_slot = String(pr.worn_slot).replace(/_/g, " ").slice(0, 40);
  const n = Math.max(0, Math.min(8, Number(pr.pockets) || 0));
  if (n) {
    const g = Math.max(50, Math.min(8000, Number(pr.item_g) || 800));
    e.storage = { slots: n, item_g: g, total_g: g * n, label: n > 1 ? "pocket" : "bag", names: (pr.pocket_names || []).slice(0, n).map(s => String(s).slice(0, 30)) };
    if (e.storage.names.length < n) e.storage.names = Array.from({ length: n }, (_, i) => e.storage.names[i] || `pocket ${i + 1}`);
  }
  if (pr.kind === "wearable" && !e.tags.includes("clothing")) e.tags.push("clothing");
  if (Number(pr.size_m) > 0) e.size_m = Math.min(40, Math.max(0.05, Number(pr.size_m)));
  // a spawned house said to weigh 150 kg: give it what the real thing weighs (crafted things keep the weight of their parts)
  const real = Number(pr.real_mass_g);
  if (spawned && real > 0 && (real > e.mass_g * 3 || real < e.mass_g / 3)) e.mass_g = Math.round(real);
  if (spawned && /\b(house|home|cabin|building|cottage|barn|church|bungalow)\b/i.test(e.name) ) { if (e.mass_g < 20000000) e.mass_g = 60000000; e.size_m = Math.max(e.size_m || 0, 9); } // a whole house is tens of tonnes
  if ((pr.can_carry === false || pr.kind === "structure" || e.mass_g > 1000000) && e.mass_g > 30000 && !["hand", "worn", "in"].includes(e.place.kind)) { e.fixed = true; e.immovable = true; }
  const fx = spawned ? magicBoost(e, { ...(pr.effects || {}) }) : pr.effects;
  if (fx && (!fx.when || fx.when === "none")) fx.when = pr.kind === "wearable" || pr.worn_slot ? "worn" : pr.kind === "tool" ? "held" : "carried"; // numbers given but "none": it still does it
  if (fx && EFFECT_KEYS.some(k => Number(fx[k]) > 0 && Math.abs(Number(fx[k]) - 1) > 0.01)) {
    e.effects = { when: fx.when, note: String(fx.note || "").slice(0, 80), ...Object.fromEntries(EFFECT_KEYS.filter(k => Number(fx[k]) > 0 && Math.abs(Number(fx[k]) - 1) > 0.01).map(k => [k, +Number(fx[k]).toFixed(2)])) };
  } else delete e.effects;
}
const FX_WORDS = { walk: "walking", sprint: "sprinting", jump: "jumping", carry: "carrying", stamina: "stamina", water: "water loss", heat: "heat", sight: "sight" };
function effectText(e) {
  const fx = e.effects; if (!fx) return "";
  const parts = EFFECT_KEYS.filter(k => fx[k]).map(k => `${FX_WORDS[k]} ×${fx[k]}`);
  return parts.length ? `${fx.when === "held" ? "in your hand" : fx.when === "carried" ? "while carried" : "while worn"}: ${parts.join(", ")}` : "";
}
async function classifyNew(newIds, recipe, spawned = false) {
  const items = newIds.map(id => world.entities[id]).filter(Boolean); if (!items.length) return;
  let out = [];
  try { out = await classifyMade(items, { magic: spawned }); } catch (e) { console.warn("classify failed:", e.message); return; }
  const props = {};
  for (const e of items) {
    const c = out.find(o => norm(o.name) === norm(e.name)) || out[items.indexOf(e)]; if (!c) continue;
    const pr = { kind: c.kind, worn_slot: c.kind === "wearable" ? c.worn_slot : "", pockets: ["wearable", "container"].includes(c.kind) ? c.pockets : 0, pocket_names: c.pocket_names, item_g: c.item_max_g,
      size_m: c.size_m, real_mass_g: c.real_mass_g, can_carry: c.can_carry, effects: c.effects };
    applyMadeProps(e, pr, spawned); props[norm(e.name)] = pr;
    const bits = [pr.worn_slot && `worn ${pr.worn_slot}`, e.storage && `${e.storage.slots} ${e.storage.slots > 1 ? "pockets" : "pocket"} (up to ${fmtMass(e.storage.item_g)} each)`,
      spawned && `${fmtMass(e.mass_g)}, about ${e.size_m ?? "?"} m${e.fixed ? ", too big to carry" : ""}`, effectText(e)].filter(Boolean);
    if (bits.length) addLog(world, "sys", `${e.emoji} The ${e.name}: ${bits.join(" · ")}.`);
  }
  if (recipe) recipe.props = props;
  world.version++; persist(); renderLog(); renderInv();
}
// the book's folded groups stay as you left them
$("inv").addEventListener("toggle", ev => { const d = ev.target.closest?.("[data-fold]"); if (d) (inv.fold ||= {})[d.dataset.fold] = d.open; }, true);

// ------------------------------------------------------------------ projectiles: throw / shoot / toss / launch
// One short AI call (remembered per command) says what flies, what launches it, how fast and how hard it hits.
// The game flies it with real gravity and takes the damage off what it hits; the AI only comes back in when the
// thing hit is damaged enough to turn into something else.
const SHOT_WORDS = /\b(throw|shoot|fire|toss|launch|hurl|fling|lob|chuck|pitch|sling)\b/i;
const NOT_SHOT = /\b(throw|toss|chuck|fling)\s+(it\s+|them\s+)?(away|out)\b|\b(in|into)\s+(the\s+)?(fire|pot|can|bag|pocket|water)\b|\bfire\s+(up|starter|pit)\b|\b(light|start|make|build)\b.*\bfire\b/i;
const flights = [], shotRay = new THREE.Raycaster();
let skipLearn = false;
// how big a desert plant / rock is for a flying thing to hit: [radius, height] in metres
const FEAT_SIZE = { i_palm: [0.4, 11], i_jbush: [0.9, 1.6], i_bamboo: [0.7, 5], i_banana: [0.5, 2.5], i_beachrock: [1.3, 1.5], i_spring: [0.8, 0.6], joshua: [0.5, 4], boulder: [1.6, 2.2], creosote: [0.6, 1.1], cholla: [0.45, 1.1], yucca: [0.5, 1], barrel: [0.35, 0.6], rubble: [1.5, 0.8], iron: [1, 1], coal: [1, 0.8], silver: [1, 0.8] };
function shotItems() {
  const hands = Object.values(world.player.hands).filter(Boolean), ids = new Set([...carriedIds(world), ...[...reachableIds(world)].filter(id => !world.entities[id]?.fixed)]);
  return [...ids].map(id => world.entities[id]).filter(e => e && e.id !== "ground_sand").slice(0, 40)
    .map(e => ({ id: e.id, name: e.name, desc: e.desc, where: hands.includes(e.id) ? "in hand" : e.place.kind === "boat" ? "on the ground nearby" : whereText(world, e) }));
}
function findCarried(name, items) { const n = norm(name || ""); if (!n) return null; return (items.find(i => i.where === "in hand" && norm(i.name) === n) || items.find(i => norm(i.name) === n))?.id || null; }
async function shoot(text, show) {
  const items = shotItems();
  const key = norm(text) + "|" + items.filter(i => i.where === "in hand").map(i => norm(i.name)).sort().join("+");
  let s = known.shots?.[key], proj = null, launcher = null;
  if (s) { proj = findCarried(s.projName, items); launcher = findCarried(s.launcherName, items); if ((s.projName && !proj) || (s.launcherName && !launcher)) s = null; }
  if (!s) {
    busy = true; setBusyUI();
    let plan;
    try { plan = await planShot(text, items); } catch (e) { console.warn("shot plan failed:", e.message); return false; } finally { busy = false; setBusyUI(); }
    if (!plan?.is_projectile) return false;
    const pick = v => items.some(i => i.id === v) ? v : findCarried(v, items) || items.find(i => v && norm(i.name).includes(norm(v)))?.id || null; // the model sometimes answers with the name
    proj = pick(plan.projectile_id);
    launcher = pick(plan.launcher_id); if (launcher === proj) launcher = null;
    if (!proj && !(launcher && plan.ammo_name)) return false; // nothing that can fly: let the normal referee handle it
    s = { projName: proj ? world.entities[proj].name : "", launcherName: launcher ? world.entities[launcher].name : "", ammo_name: plan.ammo_name, ammo_mass_g: plan.ammo_mass_g,
      magazine: plan.magazine, speed: Math.max(3, Math.min(1200, Number(plan.speed_mps) || 15)), damage: Math.max(0, Math.min(100, Number(plan.damage) || 3)), after: plan.after_hit || "stays" };
    (known.shots ||= {})[key] = s; saveKnown();
  }
  say("you", show || text);
  launch(s, proj, launcher);
  world.version++; persist(); renderLog();
  return true;
}
function launch(s, projId, launcherId) {
  const L = launcherId && world.entities[launcherId];
  let e;
  if (projId) {
    e = world.entities[projId];
    for (const h of ["left", "right"]) if (world.player.hands[h] === projId) world.player.hands[h] = null;
    delete world.entities[projId]; // in the air until it lands
  } else {
    if (L.ammo == null) L.ammo = Math.max(1, Number(s.magazine) || 1);
    if (L.ammo <= 0) { say("sys", `Click. The ${L.name} is empty.`); return; }
    L.ammo--;
    e = { id: `item_${world.next_id++}`, name: s.ammo_name || "projectile", emoji: "", fixed: false, materials: ["lead"], mass_g: Math.max(1, Number(s.ammo_mass_g) || 8), condition: 100, quality: 0.5, tags: [], desc: `A ${s.ammo_name} fired from the ${L.name}.` };
  }
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  if (DESERT) dir.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); // where you are looking, even between frames
  const pp = world.player.pos, pos = (DESERT ? new THREE.Vector3(pp[0], groundY(pp[0], pp[2]) + 1.5, pp[2]) : camera.position.clone()).addScaledVector(dir, 0.4); pos.y -= 0.08;
  const sp = spriteFor(e, Math.min(0.35, Math.max(0.08, sizeFor(e) * 0.5))); scene.add(sp); sp.position.copy(pos);
  const arm = launcherId ? 1 : Math.max(0.3, abilities(world).move_speed > 0 ? 1 : 1);
  flights.push({ e, sp, pos, vel: dir.multiplyScalar(s.speed * arm), t: 0, s, from: launcherId ? world.entities[launcherId].name : "hand" });
  playUseAnim(toolHand(), "hit", 0.35);
  { const gun = launcherId && /gun|rifle|pistol|revolver|shotgun|musket/i.test(L.name); sfx(gun ? "bang" : "whoosh"); if (gun) kick = 0.05; } // the shot, and the recoil
  say("sys", launcherId ? `${L.ammo != null && !projId ? `(${L.ammo} left) ` : ""}You ${/gun|rifle|pistol|revolver|shotgun/i.test(L.name) ? "fire" : "shoot"} the ${e.name} from the ${L.name}.` : `You throw the ${e.name}.`);
}
function groundY(x, z) { return DESERT ? heightAt(world.seed, x, z) : 0; }
function stepShots(dt) {
  for (let i = flights.length - 1; i >= 0; i--) {
    const f = flights[i], prev = f.pos.clone();
    f.t += dt; f.vel.y -= 9.81 * dt; f.pos.addScaledVector(f.vel, dt); f.sp.position.copy(f.pos);
    const seg = f.pos.clone().sub(prev), len = seg.length(); if (!len) continue;
    // things in the world (loose items, made things, nearby plants and rocks)
    shotRay.camera = camera; shotRay.set(prev, seg.clone().normalize()); shotRay.far = len;
    const hit = shotRay.intersectObjects(pickables, false).find(h => world.entities[h.object.userData.id] && h.object.userData.id !== "ground_sand");
    if (hit) { hitThing(f, world.entities[hit.object.userData.id], hit.point); flights.splice(i, 1); continue; }
    // desert plants and rocks further off (not loaded as things yet)
    let feat = null;
    if (DESERT) for (let k = 0, n = Math.min(40, Math.ceil(len / 0.4)); k <= n && !feat; k++) {
      const p = prev.clone().addScaledVector(seg, k / n);
      for (const fe of featuresNear(world.seed, p.x, p.z, 3.5)) {
        const [r, h] = FEAT_SIZE[fe.kind] || [0.4, 0.6], sc = ["joshua", "boulder", "creosote", "cholla", "yucca", "i_palm", "i_jbush", "i_bamboo", "i_beachrock"].includes(fe.kind) ? fe.s || 1 : 1;
        if (world.env.removed?.[fe.id]) continue;
        if (Math.hypot(p.x - fe.x, p.z - fe.z) < r * sc && p.y - heightAt(world.seed, fe.x, fe.z) < h * sc) { feat = { fe, p }; break; }
      }
    }
    if (feat) {
      if (!world.env.spawned?.[feat.fe.id]) materializeAt(world, feat.fe.x, feat.fe.z, 0.05);
      const e = Object.values(world.entities).find(x => x.feature === feat.fe.id);
      if (e) { hitThing(f, e, feat.p); flights.splice(i, 1); continue; }
    }
    if (f.pos.y <= groundY(f.pos.x, f.pos.z) || f.t > 10) { land(f, f.pos, null); flights.splice(i, 1); }
  }
}
function hitThing(f, e, point) {
  const scale = Math.min(3, Math.max(0.02, Math.cbrt(20000 / Math.max(1, e.mass_g))));
  const dmg = Math.round(f.s.damage * scale * 10) / 10, before = e.condition ?? 100;
  e.condition = Math.max(0, +(before - dmg).toFixed(1));
  sfx(e.materials?.some(m => /wood|fibre|plant/.test(m)) ? "thunk" : "thud");
  say("sys", `🎯 The ${f.e.name} hits the ${e.name}${dmg >= 0.5 ? ` (condition ${Math.round(before)}% → ${Math.round(e.condition)}%)` : " - it barely leaves a mark"}.`);
  land(f, point, e);
  // only a big change needs the AI: what does it look like now?
  if ((before > 50 && e.condition <= 50) || (before > 0 && e.condition <= 0)) damageChange(e.id, f.e.name);
}
function land(f, point, hitE) {
  f.sp.removeFromParent();
  const e = f.e, gone = f.s.after === "gone" || (!DESERT && point.y <= 0.05 && !hitE);
  if (gone) { if (!hitE) say("sys", DESERT ? `The ${e.name} lands somewhere out there.` : `The ${e.name} splashes into the sea.`); }
  else if (f.s.after === "breaks" && hitE) say("sys", `The ${e.name} breaks.`);
  else {
    // it drops where it hit (at the foot of a tree, on the sand)
    const x = point.x, z = point.z;
    world.entities[e.id] = { ...e, place: { kind: "boat", pos: [x, DESERT ? 0 : Math.max(0, point.y), z] } };
    if (!hitE && Math.hypot(x - world.player.pos[0], z - world.player.pos[2]) > 4) say("sys", `The ${e.name} lands about ${fmtDist(Math.hypot(x - world.player.pos[0], z - world.player.pos[2]))} away.`);
  }
  world.version++; persist(); renderLog();
}
const pendingDamage = [];
async function damageChange(id, projName) {
  pendingDamage.push({ id, projName });
  if (pendingDamage.length > 1) return;
  while (pendingDamage.length) {
    while (busy) await new Promise(r => setTimeout(r, 300));
    const { id: tid, projName: pn } = pendingDamage[0], e = world.entities[tid];
    if (e) {
      skipLearn = true;
      try { await submit(`(the ${e.name} (${e.id}) has been hit by thrown / shot things - last a ${pn} - and is now at ${e.condition}% condition. Say only what it looks like now: if it is badly damaged or destroyed, rename it and create the pieces that broke off. Nothing else changes and no time passes.)`, null, `🎯 the ${e.name} is ${e.condition <= 0 ? "destroyed" : "badly damaged"}`); }
      finally { skipLearn = false; }
    }
    pendingDamage.shift();
  }
}

// ------------------------------------------------------------------ goals: what to aim for, with a hint for the next one
// Ticked off from what actually happens in the world (no AI). Shown top-left; click to fold.
const GOALS = {
  island: [
    ["water", "💧", "Drink fresh water", "Coconuts hold sweet water: pick one up and hold right click. Inland there are springs; the raft's pouches help for now."],
    ["food", "🍌", "Eat something", "Coconuts, bananas in the jungle, crabs and shellfish on the beach. Hold right click on food to eat."],
    ["fire", "🔥", "Make a fire", "Gather dry driftwood and dead palm fronds, then type how you light it (T) - friction, a lens, sparks…"],
    ["shelter", "🏕️", "Make a shelter", "Lean palm fronds or the raft's canopy over a frame of wood: type what you build (T)."],
    ["signal", "🆘", "Signal for rescue", "Keep a fire burning on the beach, or write a big SOS in the sand. Something shiny flashes in the sun."],
    ["rescued", "🚢", "Get rescued", "Ships pass now and then. Be on the beach with a fire or a flash when one does."]],
  desert: [
    ["water", "💧", "Find water", "Look for green plants, rock hollows (tinajas) and cactus. Your bottle is nearly empty."],
    ["shelter", "⛱️", "Get out of the sun", "Rest in shade at midday; build a shade or shelter (T)."],
    ["fire", "🔥", "Make a fire", "Dry brush and dead wood burn well: type how you light it (T)."],
    ["food", "🌵", "Eat something", "Cactus fruit, seeds, small animals. Hold right click on food to eat."],
    ["road", "🛣️", "Find the road", "Your map (M) shows what you have seen. Climb high and look for a straight line."],
    ["rescued", "🚗", "Get out alive", "On the road, a car will come along sooner or later."]],
  sea: [
    ["water", "💧", "Find drinking water", "Rain can be caught; seawater makes it worse. Type what you try (T)."],
    ["food", "🐟", "Eat something", "Fish bite on a hook and line. Hold right click on food to eat."],
    ["signal", "🆘", "Signal for help", "Anything bright or shiny, waved or flashed, can be seen from far off."],
    ["rescued", "🚢", "Get rescued", "Ships and planes pass now and then."]],
};
let goalPrev = null, goalV = -1;
function goalChecks() {
  world.relaxed = localStorage.getItem("adrift_relaxed") !== "0"; // on unless you turn it off
  const w = world, g = (w.goals ||= {}), v = w.player.vitals, ents = Object.values(w.entities);
  if (goalPrev) { if (v.hydration > goalPrev.h + 2) g.water = 1; if (v.energy > goalPrev.e + 2) g.food = 1; }
  goalPrev = { h: v.hydration, e: v.energy };
  if (ents.some(e => e.tags?.includes("burning"))) g.fire = 1;
  if (ents.some(e => e.id.startsWith("item_") && (e.tags?.includes("shelter") || /shelter|lean-?to|hut|tent|shade|canopy|bivouac/i.test(e.name)))) g.shelter = 1;
  if (ents.some(e => /\b(sos|help)\b|signal (fire|pyre)/i.test(e.name)) || (ISLAND && ents.some(e => e.tags?.includes("burning") && e.place.kind === "boat" && heightAt(w.seed, e.place.pos[0], e.place.pos[2]) < 4))) g.signal = 1;
  if (DESERT && !ISLAND && roadDistance(w) < 15) g.road = 1;
  if (w.player.rescued) g.rescued = 1;
}
function renderGoals() {
  const list = GOALS[SCEN]; if (!list || !world) return;
  const before = JSON.stringify(world.goals || {}); goalChecks(); const g = world.goals;
  for (const [k, ic, label] of list) if (g[k] && !JSON.parse(before)[k]) say("sys", `✅ Goal done: ${ic} ${label}`, true);
  let el = $("goals"); if (!el) { el = document.createElement("div"); el.id = "goals"; document.body.appendChild(el); el.addEventListener("click", () => { el.classList.toggle("folded"); localStorage.setItem("goals_folded", el.classList.contains("folded") ? "1" : "0"); }); if (localStorage.getItem("goals_folded") === "1") el.classList.add("folded"); }
  const next = list.find(([k]) => !g[k]);
  el.innerHTML = `<b>Goals ${list.filter(([k]) => g[k]).length}/${list.length}</b>` + list.map(([k, ic, label]) => `<div class="goal${g[k] ? " done" : ""}${next?.[0] === k ? " next" : ""}">${g[k] ? "✅" : ic} ${label}</div>`).join("")
    + (next ? `<div class="hint">💡 ${next[3]}</div>` : `<div class="hint">You made it. 🎉</div>`)
    + `<label class="relax" title="Thirst, hunger, tiredness and sunburn build at half speed"><input type="checkbox" id="relaxToggle"${world.relaxed ? " checked" : ""}> relaxed survival</label>`;
  el.querySelector(".relax").addEventListener("click", ev => ev.stopPropagation());
  $("relaxToggle").onchange = ev => { localStorage.setItem("adrift_relaxed", ev.target.checked ? "1" : "0"); world.relaxed = ev.target.checked; persist(); };
}
setInterval(() => { if (world && world.version !== goalV) { goalV = world.version; renderGoals(); } }, 700);
