import * as THREE from "three";
import { vesselTruthText, EPISODES, ROOMS, roomAt, walkable, newState, tick, startEpisode, firePhaser, pickUpItem, useHypo, applyOrder, aiContext, crewById, canHear, log, clock, rand, people } from "./ship.js";
import { sceneImage, imageStatus } from "/js/imagegen.js";
import { createMic } from "/js/mic.js";
import { audio, ambience, music, sfx } from "/js/sound.js";
import { speak as sayLine, setVoiceEngine, voiceEngine, onVoiceStatus, configureVoice } from "/js/voice.js";
import { initModel, generateCrew, FALLBACK_CREW, flavourEpisode, interpret, vesselTalk, lastCall, modelName } from "./brain.js";

const $ = id => document.getElementById(id);
let S = null, busy = false, aiOk = false, imagegen = false;
const traces = [];

// ---------------------------------------------------------------- scene
const renderer = new THREE.WebGLRenderer({ canvas: $("view"), antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070c);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 200);
scene.add(new THREE.HemisphereLight(0xbcc8ff, 0x202028, 0.7));
const alertLight = new THREE.AmbientLight(0xff0000, 0);
scene.add(alertLight);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

const wallMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.7, metalness: 0.2 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x3c4450, roughness: 0.5, metalness: 0.5 });
const H = 3;
function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); scene.add(m); return m; }
// walls along a line with door gaps
function wallX(x0, x1, z, gaps) { // wall along x at z
  let cur = x0; for (const g of [...gaps].sort((a, b) => a - b)) { if (g - 0.9 > cur) box(g - 0.9 - cur, H, 0.2, wallMat, (cur + g - 0.9) / 2, H / 2, z); cur = g + 0.9; }
  if (x1 > cur) box(x1 - cur, H, 0.2, wallMat, (cur + x1) / 2, H / 2, z);
}
function wallZ(z0, z1, x) { box(0.2, H, z1 - z0, wallMat, x, H / 2, (z0 + z1) / 2); }
const doorMeshes = {};
for (const [id, r] of Object.entries(ROOMS)) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), new THREE.MeshStandardMaterial({ color: id === "corridor" ? 0x2a3038 : 0x3a4048, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2); scene.add(floor);
  const ceil = floor.clone(); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; ceil.material = new THREE.MeshStandardMaterial({ color: 0x1c2026 }); scene.add(ceil);
  const lamp = new THREE.PointLight(r.light, 14, 18, 1.6); lamp.position.set((r.x0 + r.x1) / 2, H - 0.3, (r.z0 + r.z1) / 2); scene.add(lamp); r._lamp = lamp;
  if (id === "corridor") continue;
  const doorSide = r.door[1]; // z of the corridor-facing wall
  const far = doorSide === r.z1 ? r.z0 : r.z1;
  wallX(r.x0, r.x1, doorSide, [r.door[0]]); wallX(r.x0, r.x1, far, []); wallZ(r.z0, r.z1, r.x0); wallZ(r.z0, r.z1, r.x1);
  const door = box(1.8, H - 0.6, 0.12, new THREE.MeshStandardMaterial({ color: 0xc04030, emissive: 0x401008 }), r.door[0], (H - 0.6) / 2, r.door[1]);
  door.visible = false; doorMeshes[id] = door;
}
// corridor walls where no room adjoins, and end caps
for (const side of [-1.5, 1.5]) {
  const rooms = Object.values(ROOMS).filter(r => r.door && r.door[1] === side).map(r => [r.x0, r.x1]).sort((a, b) => a[0] - b[0]);
  let cur = -22; for (const [a, b] of rooms) { if (a > cur) box(a - cur, H, 0.2, wallMat, (cur + a) / 2, H / 2, side); cur = Math.max(cur, b); }
  if (cur < 22) box(22 - cur, H, 0.2, wallMat, (cur + 22) / 2, H / 2, side);
}
wallZ(-1.5, 1.5, -22); wallZ(-1.5, 1.5, 22);

// furniture (simple, readable)
box(5, 0.9, 1.2, trimMat, 0, 0.45, -10.5);                     // bridge forward console
box(1.2, 0.8, 1, trimMat, -2.5, 0.4, -10.3); box(1.2, 0.8, 1, trimMat, 3, 0.4, -9);
box(1.1, 0.5, 1.1, new THREE.MeshStandardMaterial({ color: 0x553322 }), 0, 0.25, -6.5); // captain's chair
box(1.2, 0.6, 0.8, new THREE.MeshStandardMaterial({ color: 0x664433 }), 0, 0.85, -6.05);
for (const x of [-20, -17]) box(2.2, 0.7, 1, new THREE.MeshStandardMaterial({ color: 0xe8eef4 }), x, 0.35, 8); // biobeds
box(4, 0.9, 0.8, trimMat, -14, 0.45, 4);                          // medbay bench
const core = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, H, 24), new THREE.MeshStandardMaterial({ color: 0x3366ff, emissive: 0x2244ff, emissiveIntensity: 1.4 })); core.position.set(18.5, H / 2, 10); scene.add(core);
for (let i = 0; i < 7; i++) box(1.2, 1.2, 1.2, new THREE.MeshStandardMaterial({ color: 0x8a6a3a }), -20.5 + (i % 3) * 1.4, 0.6 + Math.floor(i / 3) * 1.2 * (i > 5 ? 1 : 0), -10.5 + (i % 2));
for (const z of [3.5, 7]) box(4, 0.8, 1.2, new THREE.MeshStandardMaterial({ color: 0x6a5a48 }), 0, 0.4, z);   // mess tables
box(0.2, 2.4, 2, new THREE.MeshStandardMaterial({ color: 0x223, emissive: 0x112 }), 21.85, 1.2, -6);    // outer airlock door

// ---------------------------------------------------------------- the viewscreen: procedural painter, or a local image model if available
const vsCanvas = document.createElement("canvas"); vsCanvas.width = 1024; vsCanvas.height = 512;
const vsTex = new THREE.CanvasTexture(vsCanvas); vsTex.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: vsTex }));
screen.position.set(0, 1.6, -12.85); scene.add(screen);
let vsImage = null, vsImageKey = "", vsPending = false;
const stars = Array.from({ length: 400 }, () => [Math.random() * 1024, Math.random() * 512, Math.random() * 1.6 + 0.3, Math.random()]);
function paintViewscreen(t) {
  const g = vsCanvas.getContext("2d"), V = S?.vessel, live = V && !["gone"].includes(V.state);
  if (vsImage && live) { g.drawImage(vsImage, 0, 0, 1024, 512); }
  else {
    g.fillStyle = "#020309"; g.fillRect(0, 0, 1024, 512);
    const neb = g.createRadialGradient(760, 140, 10, 760, 140, 420); neb.addColorStop(0, "rgba(90,40,120,.55)"); neb.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = neb; g.fillRect(0, 0, 1024, 512);
    for (const [x, y, r, p] of stars) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + p * 20); g.fillStyle = "#fff"; g.fillRect((x - t * 6 * r) % 1024 + (x - t * 6 * r < 0 ? 1024 : 0), y, r, r); }
    g.globalAlpha = 1;
    if (live) drawVessel(g, V, t);
  }
  g.fillStyle = "rgba(120,200,255,.8)"; g.font = "18px monospace";
  if (vsPending) { g.fillStyle = `rgba(120,200,255,${0.5 + 0.5 * Math.sin(t * 5)})`; g.fillText("RECEIVING IMAGE…", 830, 495); g.fillStyle = "rgba(120,200,255,.8)"; }
  if (S?.ship.channel && V) g.fillText(`◉ CHANNEL OPEN — ${V.captain.toUpperCase()}, ${V.name.toUpperCase()}`, 20, 30);
  if (V && live) g.fillText(`${V.name}  ${Math.round(V.dist)} km  ${V.state}`, 20, 495);
  if (S?.ship.alert === "red") { g.strokeStyle = `rgba(255,40,40,${0.5 + 0.5 * Math.sin(t * 6)})`; g.lineWidth = 8; g.strokeRect(4, 4, 1016, 504); }
  vsTex.needsUpdate = true;
}
function drawVessel(g, V, t) { // an original, blocky freighter silhouette; size grows as it closes
  const sc = Math.max(0.3, Math.min(3, 30 / V.dist)), cx = 512 + Math.sin(t * 0.3) * 20, cy = 256 + Math.cos(t * 0.4) * 8;
  g.save(); g.translate(cx, cy); g.scale(sc, sc);
  if (V.state === "destroyed") { g.fillStyle = "#553"; for (let i = 0; i < 14; i++) g.fillRect(Math.sin(i * 7) * 90 + i * t, Math.cos(i * 3) * 40, 10, 6); g.restore(); return; }
  g.fillStyle = "#3b3f46"; g.fillRect(-90, -22, 150, 44); g.fillRect(40, -34, 40, 68); g.fillStyle = "#2b2e33"; g.fillRect(-120, -12, 34, 24); g.fillRect(-60, -40, 20, 18);
  g.fillStyle = V.hostile ? "#f44" : "#fc6"; for (let i = 0; i < 6; i++) if (Math.sin(t * 3 + i) > 0) g.fillRect(-80 + i * 22, -4, 4, 4);
  g.fillStyle = "#6cf"; g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 8); g.fillRect(-128, -8, 8, 16); g.globalAlpha = 1;
  g.restore();
}
async function maybeGenerateVesselImage() {
  const V = S?.vessel; if (!V || vsPending) return;
  const key = V.name + V.look; if (key === vsImageKey) return;
  vsPending = true; vsImageKey = key;
  const img = await sceneImage(`cinematic photograph of a starship in deep space seen through a window, ${V.look}, ${V.species} design, stars, nebula, realistic, detailed`);
  if (img && vsImageKey === key) vsImage = img;
  vsPending = false;
}

// ---------------------------------------------------------------- sprites for people, creatures, items
function emojiTex(emoji, label, color = "#fff") {
  const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d");
  g.font = "180px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(emoji, 128, 200);
  if (label) { g.font = "bold 30px system-ui"; g.fillStyle = "#000a"; const w = g.measureText(label).width + 16; g.fillRect(128 - w / 2, 8, w, 40); g.fillStyle = color; g.fillText(label, 128, 30); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const sprites = new Map();
function spriteFor(key, emoji, label, size, color) {
  let s = sprites.get(key);
  const sig = emoji + label + color;
  if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })); s.scale.set(size, size * 1.25, 1); scene.add(s); sprites.set(key, s); }
  if (s.userData.sig !== sig) { s.material.map?.dispose(); s.material.map = emojiTex(emoji, label, color); s.material.needsUpdate = true; s.userData.sig = sig; }
  s.userData.seen = true; return s;
}
function syncSprites(t) {
  for (const s of sprites.values()) s.userData.seen = false;
  for (const c of S.crew) {
    const state = c.dead ? "💀" : c.stunned > 0 || c.infection >= 1 ? "😵" : c.infection > 0.35 ? "🤢" : c.emoji;
    const s = spriteFor("crew:" + c.id, state, c.name.split(" ").slice(-1)[0], 1.5, c.infection > 0.35 ? "#9f9" : "#fff");
    const down = c.dead || c.stunned > 0 || c.infection >= 1;
    s.position.set(c.pos[0], down ? 0.35 : 0.95 + Math.abs(Math.sin(t * 6 + c.voice)) * 0.03, c.pos[1]); s.userData.hit = { kind: "crew", id: c.id };
  }
  for (const k of S.creatures) { const s = spriteFor("k:" + k.id, "🐾", "", 0.45); s.position.set(k.pos[0], 0.2 + Math.abs(Math.sin(t * 14 + k.pos[0])) * 0.08, k.pos[1]); s.userData.hit = { kind: "creature", id: k.id }; }
  for (const it of S.items) { const s = spriteFor("i:" + it.id, "💉", "", 0.35); s.position.set(it.pos[0], 1.0, it.pos[1]); s.userData.hit = null; }
  for (const [k, s] of sprites) if (!s.userData.seen) { scene.remove(s); s.material.map?.dispose(); sprites.delete(k); }
}

// ---------------------------------------------------------------- controls
let yaw = 0, pitch = 0, locked = false;
const keys = {};
$("view").addEventListener("click", () => { if (!typing()) $("view").requestPointerLock(); startAudio(); });
document.addEventListener("pointerlockchange", () => { locked = document.pointerLockElement === $("view"); });
document.addEventListener("mousemove", e => { if (!locked) return; yaw -= e.movementX * 0.0022; pitch = Math.max(-1.3, Math.min(1.3, pitch - e.movementY * 0.0022)); });
document.addEventListener("mousedown", e => { if (locked && e.button === 0) shoot(); });
const typing = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
addEventListener("keydown", ev => {
  if (ev.code === "F3") { ev.preventDefault(); $("debug").classList.toggle("hidden"); renderDebug(); return; }
  if (typing()) { if (ev.code === "Escape") document.activeElement.blur(); return; }
  keys[ev.code] = true;
  if (ev.code === "KeyT" || ev.code === "Enter") { ev.preventDefault(); document.exitPointerLock(); $("cmdInput").focus(); }
  if (ev.code === "KeyF") shoot();
  if (ev.code === "KeyX") { S.player.phaser.mode = S.player.phaser.mode === "stun" ? "kill" : "stun"; toast(`Phaser set to ${S.player.phaser.mode.toUpperCase()}.`); }
  if (ev.code === "KeyE") toast(pickUpItem(S));
  if (ev.code === "KeyQ") { if (useHypo(S, "self")) toast("You inject yourself."); else toast("No hypospray."); }
  if (ev.code === "KeyH") { S.player.hypos > 0 ? toast("F with crosshair on someone uses the hypospray instead of the phaser. Holster with H.") : null; S.player.hypoReady = !S.player.hypoReady && S.player.hypos > 0; }
  if (ev.code === "KeyV" && !ev.repeat) startVoice();
});
addEventListener("keyup", ev => { keys[ev.code] = false; if (ev.code === "KeyV") stopVoice(); });

const ray = new THREE.Raycaster();
function aimed() {
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = ray.intersectObjects([...sprites.values()].filter(s => s.userData.hit), false).filter(h => h.distance < 25);
  return hits[0] ? { ...hits[0].object.userData.hit, distance: hits[0].distance, point: hits[0].point } : null;
}
let beams = [];
function shoot() {
  if (!S || S.player.dead) return;
  const target = aimed();
  if (S.player.hypoReady && target?.kind === "crew" && target.distance < 2.5) { useHypo(S, target.id); S.player.hypoReady = S.player.hypos > 0; return; }
  const r = firePhaser(S, target);
  if (r.msg) { toast(r.msg); return; }
  const from = camera.position.clone().add(new THREE.Vector3(0.25, -0.25, -0.3).applyQuaternion(camera.quaternion));
  const to = target ? target.point : camera.position.clone().add(new THREE.Vector3(0, 0, -20).applyQuaternion(camera.quaternion));
  addBeam(from, to, S.player.phaser.mode === "kill" ? 0xff5522 : 0x55aaff);
  zap(S.player.phaser.mode === "kill" ? 520 : 880);
}
function addBeam(a, b, color) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color })); scene.add(l); beams.push({ l, life: 0.15 });
}

// ---------------------------------------------------------------- talking: text / voice -> AI interpretation -> referee
$("cmd").addEventListener("submit", e => { e.preventDefault(); const t = $("cmdInput").value; $("cmdInput").value = ""; $("cmdInput").blur(); speakCommand(t); });
// Who is the captain talking to? Named person > person you're looking at > the viewscreen (the other ship)
// > whoever you were just talking to (within 2 minutes). Otherwise the AI decides.
function pickAddressee(text, viaComm) {
  const t = text.toLowerCase();
  const named = S.crew.find(c => !c.dead && (c.name.toLowerCase().split(/\s+/).some(w => w.length > 2 && new RegExp(`\\b${w.replace(/[^a-z]/g, "")}\\b`).test(t)) || new RegExp(`\\b(${c.role.split(" ")[0].toLowerCase()}|${c.id})\\b`).test(t)));
  if (named) return { kind: "crew", id: named.id, why: "named" };
  const V = S.vessel, vesselHere = V && !["gone", "destroyed"].includes(V.state);
  if (vesselHere && /\b(on screen|to the (other )?ship|to them|hail|tell them)\b/.test(t) && !/^(hail|open)/.test(t)) return { kind: "vessel", why: "named" };
  const a = aimed();
  // still looking where you were when you last spoke -> same conversation (e.g. named someone while facing the screen)
  const lastOk = S.lastTalk && S.t - S.lastTalk.t < 120 && (S.lastTalk.kind !== "vessel" || vesselHere) && (S.lastTalk.kind !== "crew" || !S.crew.find(c => c.id === S.lastTalk.id)?.dead);
  if (lastOk && S.lastTalk.gaze === gazeKey()) return { ...S.lastTalk, why: "still talking with them" };
  if (!viaComm && a?.kind === "crew" && a.distance < 9) return { kind: "crew", id: a.id, why: "looking at them" };
  if (!viaComm && vesselHere && lookingAtScreen()) return { kind: "vessel", why: "looking at the viewscreen" };
  if (lastOk) return { ...S.lastTalk, why: "still talking with them" };
  return null;
}
function gazeKey() { const a = aimed(); return a?.kind === "crew" && a.distance < 9 ? "crew:" + a.id : lookingAtScreen() ? "screen" : "none"; }
function lookingAtScreen() {
  if (roomAt(...S.player.pos) !== "bridge") return false;
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  return ray.intersectObject(screen, false).length > 0;
}
// Orders meant for the bridge crew even while facing the screen
const SHIP_ORDER = /^(fire|raise|lower|red alert|yellow alert|stand down|scan|hail|open (a )?channel|close (the )?channel|evasive|shields|get us|take us|helm|beam|bring them|dock)/i;

async function speakCommand(text) {
  text = text.trim(); if (!text || busy || S.player.dead) return;
  const viaComm = lastViaComm = /^(comm|communicator|intercom|all hands|bridge to|captain to)\b/i.test(text);
  if (viaComm) sfx("comm");
  log(S, "you", text); renderLog();
  if (!aiOk) { log(S, "sys", "The local AI isn't running (see the launcher window). You can still move, shoot and use items."); renderLog(); return; }
  let target = pickAddressee(text, viaComm);
  if (target?.kind === "vessel" && SHIP_ORDER.test(text)) target = null; // "fire on them" is an order to the crew
  const V = S.vessel;
  busy = true; $("aistatus").textContent = "🧠 …";
  const crewTarget = target?.kind === "crew" && S.crew.find(c => c.id === target.id);
  thinking(target?.kind === "vessel" ? `📡 Waiting for ${V.captain} to answer…` : viaComm ? `📡 ${crewTarget ? crewTarget.name + " is" : "The crew are"} answering over the comm…` : `💭 ${crewTarget ? crewTarget.name + " is" : "The crew are"} thinking…`);
  const ctx = aiContext(S, viaComm), tr = { text, time: clock(S.t), ctx, target };
  traces.unshift(tr); if (traces.length > 12) traces.pop();
  try {
    if (target?.kind === "vessel") {
      // talking to the other ship: open the channel if needed, then its captain answers in their own role
      if (!S.ship.channel) { S.ship.channel = true; log(S, "sys", `Channel open to the ${V.name}.`); sfx("comm"); }
      V.memory ||= [];
      const out = await vesselTalk({ ...V, truth_text: vesselTruthText(V) }, text, V.memory);
      tr.raw = out; tr.ms = lastCall?.ms;
      const reply = String(out.reply || "").replace(/^[^:]{1,40}:\s*/, "").trim();
      V.memory.push(`Halcyon captain: ${text}`, `${V.captain}: ${reply}`);
      const results = applyOrder(S, { addressee: "vessel", order: "none", room: "", override: false, reply: "", vessel_reply: reply, vessel_action: out.action || "none" }, true, text);
      tr.result = results;
      for (const r of results) { log(S, r.who, r.line); if (r.who === "vessel") speak({ voice: 9, gender: "male", id: null }, r.line); }
      if (out.action && out.action !== "none") log(S, "sys", { flee: `The ${V.name} is turning away.`, attack: `The ${V.name} is powering weapons!`, send_survivors: `The ${V.name} is ready to send people across.`, surrender: `The ${V.name} surrenders.` }[out.action] || "");
      S.lastTalk = { kind: "vessel", t: S.t, gaze: gazeKey() };
    } else {
      ctx.conversation = { probably_talking_to: target ? target.id : "unclear - decide from the words", because: target?.why || "", last_spoke_with: S.lastTalk?.id || S.lastTalk?.kind || "nobody" };
      const o = await interpret(text, ctx);
      if (crewTarget && (o.addressee === "vessel" || o.addressee === "ship" || !crewById(S, o.addressee))) o.addressee = crewTarget.id;
      if (o.addressee === "vessel" && V) o.addressee = "helm"; // the crew call never speaks for the other ship
      o.vessel_reply = ""; o.vessel_action = "none";
      tr.raw = o; tr.ms = lastCall?.ms;
      const addressee = crewById(S, o.addressee);
      const heard = addressee && canHear(S, addressee, viaComm);
      const results = applyOrder(S, o, viaComm, text);
      tr.result = results;
      if (addressee && o.reply) {
        if (heard) { log(S, addressee.id, `${addressee.name}: ${o.reply}`); speak(addressee, o.reply); addressee.memory.push(`Captain: ${text}`, `${addressee.name}: ${o.reply}`); addressee.memory = addressee.memory.slice(-8); }
        else log(S, "sys", `(${addressee.name} can't hear you${addressee.dead ? " - they're dead" : ""}. Start with "comm" to use your communicator.)`);
      }
      for (const r of results) { log(S, r.who, r.line); if (S.crew.find(c => c.id === r.who)) speak(S.crew.find(c => c.id === r.who), r.line); }
      if (addressee) S.lastTalk = { kind: "crew", id: addressee.id, t: S.t, gaze: gazeKey() };
    }
  } catch (err) { log(S, "sys", `AI error: ${err.message}`); tr.error = err.message; }
  busy = false; thinking(""); $("aistatus").textContent = `🧠 ${modelName}`; renderLog(); renderDebug();
}

// ---------------------------------------------------------------- voices out (offline Windows voices) and in (hold V)
// Kokoro neural voices (opt-in download) or Windows voices; crew over the communicator sound like a radio
let lastViaComm = false;
function speak(who, line) {
  if (!line) return;
  sayLine(line, { voice: who.voice || 0, gender: who.gender, radio: lastViaComm && who.id && roomAt(...(who.pos || [0, 0])) !== roomAt(...S.player.pos) });
}
configureVoice("voice_engine_ship", "system");
$("voiceSel").value = voiceEngine();
$("voiceSel").onchange = async ev => { ev.target.value = await setVoiceEngine(ev.target.value); };
onVoiceStatus(t => { $("voiceStatus").textContent = t; });
// hold V or click 🎙: offline whisper.cpp if the launcher set it up, otherwise browser speech
const mic = createMic({ button: $("mic"), input: $("cmdInput"), onText: t => speakCommand(t), onMessage: m => toast(m), isBusy: () => busy });
mic.detect();
const startVoice = () => mic.start(), stopVoice = () => mic.stop();

// ---------------------------------------------------------------- ambient sound: engine hum + klaxon
let actx = null, klaxonT = 0;
function startAudio() { if (actx) return; actx = audio(); ambience("ship"); music("ship", "calm"); }
let lastMood = "";
function updateMusic() {
  if (!actx || !S) return;
  const mood = S.player.dead ? "sad" : S.ship.alert === "red" || S.creatures.length > 10 ? "danger" : S.episode && !S.episode.done ? "tense" : "calm";
  if (mood !== lastMood) { lastMood = mood; music("ship", mood); }
}
function beep(f, d, type = "square", vol = 0.06) { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; g.gain.value = vol; g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + d); }
function zap(f) { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * 2, actx.currentTime); o.frequency.exponentialRampToValueAtTime(f / 2, actx.currentTime + 0.25); g.gain.value = 0.08; g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.3); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.3); }

// ---------------------------------------------------------------- HUD
function toast(msg) { if (!msg) return; log(S, "sys", msg); renderLog(); }
let lastLogLen = -1;
function renderLog() {
  if (S.log.length === lastLogLen) return; lastLogLen = S.log.length;
  const cls = w => ["you", "sys", "bad", "good", "ep", "vessel"].includes(w) ? w : "crew";
  $("log").innerHTML = S.log.slice(-14).map(l => `<div class="l-${cls(l.who)}"><span class="dim">${clock(l.t)}</span> ${esc(l.text)}</div>`).join("");
  $("log").scrollTop = 1e9;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function renderHud() {
  const P = S.player, sh = S.ship, here = roomAt(...P.pos);
  $("hud").innerHTML = `<b>${esc(S.episode && !S.episode.done ? S.episode.title : "Quiet watch")}</b> · ${ROOMS[here]?.name || ""}<br>
    <span class="${sh.alert}">${sh.alert.toUpperCase()} ALERT</span> · shields ${sh.shields ? "UP" : "down"} · power ${Math.round(sh.power)}% · hull ${Math.round(sh.hull)}%<br>
    ❤️ ${Math.round(P.health)} ${P.infection > 0.35 ? "· 🤒 sick" : ""} · 🔫 ${P.phaser.mode.toUpperCase()} ${Math.round(P.phaser.charge)}% · 💉 ${P.hypos}${P.hypoReady ? " (ready)" : ""}${S.creatures.length ? ` · 🐾 ${S.creatures.length}` : ""}`;
  const a = aimed(); const c = a?.kind === "crew" && S.crew.find(c => c.id === a.id);
  $("target").textContent = c ? `${c.name} — ${c.role}${c.dead ? " (dead)" : c.stunned > 0 ? " (unconscious)" : c.infection > 0.35 ? " (sick)" : ""}` : a?.kind === "creature" ? "small furry creature" : "";
}
function renderDebug() {
  if ($("debug").classList.contains("hidden")) return;
  const j = o => esc(typeof o === "string" ? o : JSON.stringify(o, null, 1));
  $("debugBody").innerHTML = traces.map((t, i) => `<details ${i ? "" : "open"}><summary><b>${esc(t.text)}</b> <span class="dim">${t.time} · ${t.ms || "…"} ms</span></summary>
    <div class="dstep"><b>AI answer</b><pre>${j(t.raw || t.error || "")}</pre></div><div class="dstep d-final"><b>referee result</b><pre>${j(t.result || [])}</pre></div>
    <details><summary>what the AI was told</summary><pre>${j(t.ctx)}</pre></details></details>`).join("") || "<p class=dim>Say something and the AI's work shows up here.</p>";
}

// ---------------------------------------------------------------- loop
let last = performance.now(), saveT = 0, epBusy = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!S) { renderer.render(scene, camera); return; }
  const P = S.player;
  if (!P.dead && !typing()) {
    const sp = (keys.ShiftLeft ? 5 : 3) * (P.health < 40 || P.infection > 0.6 ? 0.55 : 1) * dt;
    const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    if (f || st) {
      const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * st) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * st) * sp;
      if (walkable(S, P.pos[0] + dx, P.pos[1])) P.pos[0] += dx;
      if (walkable(S, P.pos[0], P.pos[1] + dz)) P.pos[1] += dz;
    }
  }
  const ev = {};
  tick(S, dt, ev);
  if (ev.wantEpisode && !epBusy) newEpisode();
  if (ev.bitten) { $("flash").style.opacity = 0.5; beep(180, 0.08, "square", 0.04); }
  if (ev.hit) { $("flash").style.opacity = 0.8; beep(70, 0.6, "sawtooth", 0.15); shake = 0.4; }
  for (const [a, b] of ev.shots || []) { addBeam(new THREE.Vector3(a[0], 1.2, a[1]), new THREE.Vector3(b[0], 0.2, b[1]), 0x55aaff); zap(880); }
  $("flash").style.opacity = Math.max(0, Number($("flash").style.opacity || 0) - dt * 2);
  if (ev.dead) { document.exitPointerLock(); $("overlay").classList.remove("hidden"); $("overlayText").innerHTML = `<h2>${S.ship.hull <= 0 ? "The Halcyon is lost" : "You are dead"}</h2><p>${esc(S.log.slice(-1)[0]?.text || "")}</p>`; }
  shake = Math.max(0, shake - dt);
  camera.position.set(P.pos[0] + (Math.random() - 0.5) * shake * 0.2, P.dead ? 0.3 : 1.65, P.pos[1] + (Math.random() - 0.5) * shake * 0.2);
  camera.rotation.set(pitch, yaw, P.dead ? 1.2 : 0, "YXZ");
  const red = S.ship.alert === "red"; alertLight.intensity = red ? 0.35 + 0.35 * Math.sin(now / 300) : 0;
  if (red && actx && now - klaxonT > 2200) { klaxonT = now; beep(660, 0.35, "square", 0.04); setTimeout(() => beep(520, 0.35, "square", 0.04), 380); }
  for (const [id, d] of Object.entries(doorMeshes)) d.visible = !!S.ship.sealed[id];
  for (const [id, r] of Object.entries(ROOMS)) r._lamp.color.setHex(S.ship.vented[id] ? 0x223344 : red ? 0xff6655 : r.light);
  core.material.emissiveIntensity = 0.6 + S.ship.power / 100 + Math.sin(now / 200) * 0.2;
  for (const b of beams) { b.life -= dt; if (b.life <= 0) scene.remove(b.l); } beams = beams.filter(b => b.life > 0);
  syncSprites(now / 1000);
  paintViewscreen(now / 1000);
  renderHud(); renderLog(); updateMusic();
  if (S.vessel && S.vessel.state !== "gone" && !vsPending) maybeGenerateVesselImage();
  if (actx && S.creatures.some(k => Math.hypot(k.pos[0] - P.pos[0], k.pos[1] - P.pos[1]) < 5) && Math.random() < dt * 1.2) sfx("squeak");
  saveT += dt; if (saveT > 10) { saveT = 0; localStorage.setItem("halcyon_save", JSON.stringify(S)); }
  renderer.render(scene, camera);
}
let shake = 0;

// "the AI is working" banner: shown whenever the game waits on the local model or image generator
function thinking(text) { const el = $("thinking"); el.textContent = text; el.classList.toggle("hidden", !text); }
async function newEpisode() {
  thinking("📡 Sensors are picking something up…");
  epBusy = true;
  const kinds = ["contagion", "infestation", "vessel"], kind = kinds[(S.ep_count + Math.floor(rand() * 3)) % 3];
  let fl = null;
  if (aiOk) { try { fl = await flavourEpisode(kind, kind === "vessel" ? "an unknown ship appears; its intent is unknown" : EPISODES[kind].truth()); } catch {} }
  if (fl) fl.opening = String(fl.opening || "").slice(0, 240);
  startEpisode(S, kind, fl);
  const helm = S.crew.find(c => c.id === "helm"); if (helm && !helm.dead) speak(helm, S.log.slice(-1)[0].text);
  vsImage = null; maybeGenerateVesselImage();
  epBusy = false; thinking("");
}

// ---------------------------------------------------------------- start
async function boot(fresh) {
  const st = await initModel(); aiOk = st.ok; imagegen = st.imagegen; imageStatus();
  $("aistatus").textContent = aiOk ? `🧠 ${st.model}` : "🧠 offline";
  const saved = !fresh && JSON.parse(localStorage.getItem("halcyon_save") || "null");
  if (saved?.version === 1) { S = saved; }
  else {
    $("overlayText").innerHTML = "<div class=spinner></div><h2>Assembling your crew…</h2><p>The local AI is writing their backgrounds. This takes 10–30 seconds.</p>";
    let bios = FALLBACK_CREW;
    if (aiOk) { try { bios = await generateCrew(); } catch (e) { console.warn("crew generation failed, using defaults", e); log(S || { log: [] }, "sys", "(The AI could not write the crew - using the standard crew.)"); } }
    S = newState(bios);
    log(S, "sys", "You are the captain of the survey ship Halcyon. Walk the ship, talk to your crew (T), give orders. Start with \"comm\" to use your communicator from anywhere.");
  }
  yaw = 0; $("overlay").classList.add("hidden");
  $("crewList").innerHTML = S.crew.map(c => `<div class="crewcard"><b>${c.emoji} ${esc(c.name)}</b> <span class="dim">${esc(c.role)}, ${c.age}</span><br>${esc(c.background)}<br><i>${esc(c.personality)}${c.quirk ? " · " + esc(c.quirk) : ""}</i></div>`).join("");
  lastLogLen = -1; renderLog();
  maybeGenerateVesselImage();
}
$("newGame").onclick = () => { if (confirm("Start a new game with a new crew?")) boot(true); };
$("crewBtn").onclick = () => $("crewPanel").classList.toggle("hidden");
requestAnimationFrame(frame);
boot(false);
window.halcyon = { get S() { return S; }, speakCommand, traces, newEpisode };
