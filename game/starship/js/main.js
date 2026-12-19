import * as THREE from "three";
import { vesselTruthText, EPISODES, ROOMS, roomAt, walkable, newState, tick, startEpisode, startEncounter, firePhaser, pickUpItem, useHypo, applyOrder, aiContext, crewById, canHear, log, clock, rand, people, FABRICATOR, nearFabricator, fabricate, useInventoryItem, dropInventoryItem, flyPlan, flyHeading, goalStep, guessGoal } from "./ship.js";
import { starAt, planetsFor, currentStar, etaSeconds, courseSeconds, systemNames, textSeed, knownStars, GRID, keyOf, isRevealed } from "./galaxy.js";
import { drawMap, initMap, openMap, closeMap, mapOpen, tickMap, refreshMapInfo, planetPrompt, hitTest, tipHTML, mapSpan, zoomShared } from "./map.js";
import { sceneImage, imageStatus, cachedScene } from "/js/imagegen.js";
import { createMic } from "/js/mic.js";
import { audio, ambience, music, sfx } from "/js/sound.js";
import { speak as sayLine, setVoiceEngine, voiceEngine, onVoiceStatus, configureVoice } from "/js/voice.js";
import { initModel, generateCrew, FALLBACK_CREW, flavourEpisode, interpret, vesselTalk, describeSystem, describeContact, fabricateSpec, lastCall, modelName, parseGoal, awayReport } from "./brain.js";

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
// the star map table on the bridge (click it, or press M)
box(2.4, 0.9, 1.6, trimMat, 4.6, 0.45, -4.4);
const tableCanvas = document.createElement("canvas"); tableCanvas.width = 1024; tableCanvas.height = 668;
const tableTex = new THREE.CanvasTexture(tableCanvas); tableTex.colorSpace = THREE.SRGBColorSpace;
const mapTable = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.5), new THREE.MeshBasicMaterial({ map: tableTex }));
mapTable.rotation.x = -Math.PI / 2; mapTable.position.set(4.6, 0.91, -4.4); scene.add(mapTable);
// the fabricator in the mess hall (click it, or stand next to it and say what you want)
const fabMesh = box(1.3, 2.2, 0.5, new THREE.MeshStandardMaterial({ color: 0x2a3344, metalness: 0.6, roughness: 0.3 }), FABRICATOR.pos[0], 1.1, 9.72);
const fabGlow = box(0.9, 0.8, 0.05, new THREE.MeshStandardMaterial({ color: 0x113355, emissive: 0x3388ff, emissiveIntensity: 0.6 }), FABRICATOR.pos[0], 1.35, 9.45);
const fabPad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x334455, emissive: 0x2266aa, emissiveIntensity: 0.4 }));
fabPad.position.set(FABRICATOR.pad[0], 0.9, FABRICATOR.pad[1]); scene.add(fabPad);
box(1.1, 0.88, 1.1, trimMat, FABRICATOR.pad[0], 0.44, FABRICATOR.pad[1]);
// the desk in front of the captain's chair: its glowing button puts the star map up on the viewscreen
box(1.5, 0.85, 0.6, trimMat, 0, 0.425, -7.55);
const deskBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0x224466, emissive: 0x33aaff, emissiveIntensity: 0.9 }));
deskBtn.position.set(0.4, 0.87, -7.55); scene.add(deskBtn);
let vsMap = false;
// zoom buttons beside it (− left, + right): zoom the table, the viewscreen and the big map together
const zoomBtnMat = c => new THREE.MeshStandardMaterial({ color: 0x333a44, emissive: c, emissiveIntensity: 0.7 });
const deskOut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.16), zoomBtnMat(0xffaa33)); deskOut.position.set(0.05, 0.87, -7.55); scene.add(deskOut);
const deskIn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.16), zoomBtnMat(0x66ff66)); deskIn.position.set(0.7, 0.87, -7.55); scene.add(deskIn);
function deskZoom(f) { zoomShared(S, f); beep(f > 1 ? 990 : 440, 0.06, "sine", 0.05); toast(`Map zoom: ${mapSpan(S) < 1 ? mapSpan(S).toFixed(2) : Math.round(mapSpan(S) * 10) / 10} sectors across.`); }
function toggleViewscreenMap() { vsMap = !vsMap; deskBtn.material.emissive.setHex(vsMap ? 0x55ff99 : 0x33aaff); beep(vsMap ? 880 : 520, 0.08, "sine", 0.05); toast(vsMap ? "Star map on the main viewscreen." : "Viewscreen back to the view outside."); }
// table map: centred on the ship; point at it to get pop-ups
let tableGeo = null, tableHover = null;
const tableView = () => ({ cx: S.nav.pos[0], cy: S.nav.pos[1], cs: tableCanvas.width / mapSpan(S) });
function tableTipTick() {
  const el = $("tableTip"); let h = null;
  if (locked && tableGeo && !mapOpen()) {
    ray.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hit = ray.intersectObject(mapTable, false)[0];
    if (hit && hit.distance < 4 && hit.uv) h = hitTest(S, hit.uv.x * tableCanvas.width, (1 - hit.uv.y) * tableCanvas.height, tableGeo);
  }
  const html = h && tipHTML(S, h);
  tableHover = html ? (h.id || null) : null;
  el.classList.toggle("hidden", !html); if (html && el.innerHTML !== html + "<br><span class=dim>click to open the map</span>") el.innerHTML = html + "<br><span class=dim>click to open the map</span>";
}
const clickables = [{ mesh: deskBtn, act: () => toggleViewscreenMap(), range: 3 }, { mesh: deskIn, act: () => deskZoom(1.5), range: 3 }, { mesh: deskOut, act: () => deskZoom(1 / 1.5), range: 3 }, { mesh: mapTable, act: () => openMap(), range: 4 }, { mesh: fabMesh, act: () => openFabricator(), range: 3.5 }, { mesh: fabGlow, act: () => openFabricator(), range: 3.5 }];

// ---------------------------------------------------------------- the viewscreen: procedural painter, or a local image model if available
const vsCanvas = document.createElement("canvas"); vsCanvas.width = 1024; vsCanvas.height = 512;
const vsTex = new THREE.CanvasTexture(vsCanvas); vsTex.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: vsTex }));
screen.position.set(0, 1.6, -12.85); scene.add(screen);
let vsImage = null, vsImageKey = "", vsPending = false;
const stars = Array.from({ length: 400 }, () => [Math.random() * 1024, Math.random() * 512, Math.random() * 1.6 + 0.3, Math.random()]);
// what's outside: warp streaks, the star we're at, the planet we orbit (generated picture when available), or a ship
let planetImg = null, planetImgKey = "";
function paintViewscreen(t) {
  const g = vsCanvas.getContext("2d"), V = S?.vessel, live = V && !["gone"].includes(V.state);
  const nav = S?.nav, star = nav && currentStar(S.seed, nav), sys = star && nav.systems[star.key], planet = sys && nav.orbit != null ? sys.planets[nav.orbit] : null;
  if (vsMap) { drawMap(vsCanvas, S, { small: true, t, view: { cx: nav.pos[0], cy: nav.pos[1], cs: 1024 / mapSpan(S) } }); g.fillStyle = "rgba(120,200,255,.9)"; g.font = "bold 18px monospace"; g.fillText("STELLAR CARTOGRAPHY", 20, 30); }
  else if (vsImage && live) { g.drawImage(vsImage, 0, 0, 1024, 512); }
  else if (nav?.course) { // warp
    g.fillStyle = "#01020a"; g.fillRect(0, 0, 1024, 512);
    for (const [x, y, r, p] of stars) { const a = (p * 6.283), d = ((t * 0.6 + p) % 1), R = d * 640; const cx = 512 + Math.cos(a) * R, cy = 256 + Math.sin(a) * R * 0.6, L = 6 + d * 70 * r;
      g.strokeStyle = `rgba(${170 + p * 80},${200 + p * 50},255,${d})`; g.lineWidth = r; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.6); g.stroke(); }
  } else {
    g.fillStyle = "#020309"; g.fillRect(0, 0, 1024, 512);
    const neb = g.createRadialGradient(760, 140, 10, 760, 140, 420); neb.addColorStop(0, "rgba(90,40,120,.55)"); neb.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = neb; g.fillRect(0, 0, 1024, 512);
    for (const [x, y, r, p] of stars) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + p * 20); g.fillStyle = "#fff"; g.fillRect((x - t * 2 * r) % 1024 + (x - t * 2 * r < 0 ? 1024 : 0), y, r, r); }
    g.globalAlpha = 1;
    if (planet) {
      const key = `${sys.name}:${planet.i}`;
      if (planetImgKey !== key) { planetImgKey = key; planetImg = null; vsPending = true; cachedScene(`planet:${sys.name}:${planet.i}`, planetPrompt(planet), 768, 384).then(u => { vsPending = false; if (u && planetImgKey === key) { const im = new Image(); im.onload = () => { planetImg = im; }; im.src = u; } }); }
      if (planetImg && !live) g.drawImage(planetImg, 0, 0, 1024, 512);
      else drawPlanet(g, planet, t);
    } else if (star) {
      const glow = g.createRadialGradient(780, 200, 0, 780, 200, 260); glow.addColorStop(0, star.color); glow.addColorStop(0.15, star.color + "cc"); glow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = glow; g.fillRect(0, 0, 1024, 512);
    }
    if (live) drawVessel(g, V, t);
  }
  if (nav && !live && !vsMap) { g.fillStyle = "rgba(120,200,255,.8)"; g.font = "18px monospace"; g.fillText(nav.course ? `WARP → ${nav.course.name.toUpperCase()}  ETA ${etaSeconds(nav, nav.course.to)}s` : planet ? `ORBIT: ${planet.name.toUpperCase()}` : sys ? sys.name.toUpperCase() : star ? `UNCHARTED ${star.name.toUpperCase()}` : "DEEP SPACE", 20, 30); }
  g.fillStyle = "rgba(120,200,255,.8)"; g.font = "18px monospace";
  if (vsPending) { g.fillStyle = `rgba(120,200,255,${0.5 + 0.5 * Math.sin(t * 5)})`; g.fillText("RECEIVING IMAGE…", 830, 495); g.fillStyle = "rgba(120,200,255,.8)"; }
  if (S?.ship.channel && V) g.fillText(`◉ CHANNEL OPEN — ${V.captain.toUpperCase()}, ${V.name.toUpperCase()}`, 20, 30);
  if (V && live) g.fillText(`${V.name}  ${Math.round(V.dist)} km  ${V.state}`, 20, 495);
  if (S?.ship.alert === "red") { g.strokeStyle = `rgba(255,40,40,${0.5 + 0.5 * Math.sin(t * 6)})`; g.lineWidth = 8; g.strokeRect(4, 4, 1016, 504); }
  vsTex.needsUpdate = true;
}
const PLANET_COLORS = { barren: ["#8a857c", "#5a554e"], gas: ["#d9b38c", "#9c6b44"], ice: ["#dfeefa", "#9fb9d0"], desert: ["#d8a05a", "#9a6634"], lava: ["#40201a", "#ff5a1a"], toxic: ["#e8d79a", "#b8a060"], ocean: ["#2b66b8", "#16386e"], garden: ["#3f7fbf", "#4f8f3a"] };
function drawPlanet(g, p, t) { // simple stand-in until the picture arrives
  const [a, b] = PLANET_COLORS[p.type] || ["#888", "#444"], cx = 560, cy = 640, R = 520;
  const grad = g.createRadialGradient(cx - 200, cy - 260, 40, cx, cy, R); grad.addColorStop(0, a); grad.addColorStop(1, b);
  g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  if (p.type === "gas") { g.globalAlpha = 0.25; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(cx - R, cy - R + i * 60 + Math.sin(t * 0.2 + i) * 4, R * 2, 24); } g.globalAlpha = 1; }
  if (p.type === "garden" || p.type === "ocean") { g.fillStyle = "rgba(255,255,255,.25)"; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(cx - 300 + i * 110 + Math.sin(t * 0.05 + i) * 20, cy - 420 + (i % 3) * 50, 70, 14, 0.2, 0, 7); g.fill(); } }
  g.strokeStyle = "rgba(150,200,255,.35)"; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, R + 4, 0, 7); g.stroke();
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
    if (c.away) continue;
    const state = c.dead ? "💀" : c.stunned > 0 || c.infection >= 1 ? "😵" : c.infection > 0.35 ? "🤢" : c.emoji;
    const s = spriteFor("crew:" + c.id, state, c.name.split(" ").slice(-1)[0], 1.5, c.infection > 0.35 ? "#9f9" : "#fff");
    const down = c.dead || c.stunned > 0 || c.infection >= 1;
    s.position.set(c.pos[0], down ? 0.35 : 0.95 + Math.abs(Math.sin(t * 6 + c.voice)) * 0.03, c.pos[1]); s.userData.hit = { kind: "crew", id: c.id };
  }
  for (const k of S.creatures) { const s = spriteFor("k:" + k.id, "🐾", "", 0.45); s.position.set(k.pos[0], 0.2 + Math.abs(Math.sin(t * 14 + k.pos[0])) * 0.08, k.pos[1]); s.userData.hit = { kind: "creature", id: k.id }; }
  for (const it of S.items) { const s = spriteFor("i:" + it.id, it.kind === "fab" ? it.item.emoji : "💉", "", it.kind === "fab" ? 0.5 : 0.35); s.position.set(it.pos[0], 1.15, it.pos[1]); s.userData.hit = null; }
  for (const [k, s] of sprites) if (!s.userData.seen) { scene.remove(s); s.material.map?.dispose(); sprites.delete(k); }
}

// ---------------------------------------------------------------- controls
let yaw = 0, pitch = 0, locked = false;
const keys = {};
$("view").addEventListener("click", () => { if (!typing()) $("view").requestPointerLock(); startAudio(); });
document.addEventListener("pointerlockchange", () => { locked = document.pointerLockElement === $("view"); });
document.addEventListener("mousemove", e => { if (!locked) return; yaw -= e.movementX * 0.0022; pitch = Math.max(-1.3, Math.min(1.3, pitch - e.movementY * 0.0022)); });
document.addEventListener("mousedown", e => { if (!locked || e.button !== 0) return; const c = clickedThing(); if (c) c.act(); else shoot(); });
// the map table / fabricator under the crosshair, if close enough to touch
function clickedThing() {
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  for (const c of clickables) { const h = ray.intersectObject(c.mesh, false)[0]; if (h && h.distance < c.range) return c; }
  return null;
}
const typing = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
addEventListener("keydown", ev => {
  if (ev.code === "F3") { ev.preventDefault(); $("debug").classList.toggle("hidden"); renderDebug(); return; }
  if (ev.code === "Escape" && mapOpen()) { closeMap(); return; }
  if (typing()) { if (ev.code === "Escape") { document.activeElement.blur(); $("fabPanel").classList.add("hidden"); } return; }
  if (ev.code === "KeyM") { mapOpen() ? closeMap() : openMap(); return; }
  if (ev.code === "KeyI") { toggleInventory(); return; }
  if (mapOpen()) return;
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
  // remember where you stood and what you faced when you spoke: walking off while the AI thinks doesn't change who heard you
  const at = { pos: [...S.player.pos], gaze: gazeKey() };
  if (!viaComm && nearFabricator(S, at) && FAB_WORDS.test(text)) return doFabricate(text.replace(FAB_PREFIX, ""));
  if (viaComm) sfx("comm");
  log(S, "you", text); renderLog();
  if (!aiOk) { log(S, "sys", "The local AI isn't running (see the launcher window). You can still move, shoot and use items."); renderLog(); return; }
  let target = pickAddressee(text, viaComm);
  if (target?.kind === "vessel" && SHIP_ORDER.test(text)) target = null; // "fire on them" is an order to the crew
  const V = S.vessel;
  busy = true; $("aistatus").textContent = "🧠 …";
  const crewTarget = target?.kind === "crew" && S.crew.find(c => c.id === target.id);
  thinking(target?.kind === "vessel" ? `📡 Waiting for ${V.captain} to answer…` : viaComm ? `📡 ${crewTarget ? crewTarget.name + " is" : "The crew are"} answering over the comm…` : `💭 ${crewTarget ? crewTarget.name + " is" : "The crew are"} thinking…`);
  const ctx = aiContext(S, viaComm, at), tr = { text, time: clock(S.t), ctx, target };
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
      const results = applyOrder(S, { addressee: "vessel", order: "none", room: "", override: false, reply: "", vessel_reply: reply, vessel_action: out.action || "none" }, true, text, at);
      tr.result = results;
      for (const r of results) { log(S, r.who, r.line); if (r.who === "vessel") speak({ voice: 9, gender: "male", id: null }, r.line); }
      if (out.action && out.action !== "none") log(S, "sys", { flee: `The ${V.name} is turning away.`, attack: `The ${V.name} is powering weapons!`, send_survivors: `The ${V.name} is ready to send people across.`, surrender: `The ${V.name} surrenders.` }[out.action] || "");
      S.lastTalk = { kind: "vessel", t: S.t, gaze: at.gaze };
    } else {
      ctx.conversation = { probably_talking_to: target ? target.id : "unclear - decide from the words", because: target?.why || "", last_spoke_with: S.lastTalk?.id || S.lastTalk?.kind || "nobody" };
      const o = await interpret(text, ctx);
      if (crewTarget && (o.addressee === "vessel" || o.addressee === "ship" || !crewById(S, o.addressee))) o.addressee = crewTarget.id;
      if (o.addressee === "vessel" && V) o.addressee = "helm"; // the crew call never speaks for the other ship
      o.vessel_reply = ""; o.vessel_action = "none";
      tr.raw = o; tr.ms = lastCall?.ms;
      const addressee = crewById(S, o.addressee);
      const heard = addressee && canHear(S, addressee, viaComm, at);
      const results = applyOrder(S, o, viaComm, text, at);
      tr.result = results;
      if (addressee && o.reply) {
        if (heard) { log(S, addressee.id, `${addressee.name}: ${o.reply}`); speak(addressee, o.reply); addressee.memory.push(`Captain: ${text}`, `${addressee.name}: ${o.reply}`); addressee.memory = addressee.memory.slice(-8); }
        else log(S, "sys", `(${addressee.name} can't hear you${addressee.dead ? " - they're dead" : ""}. Start with "comm" to use your communicator.)`);
      }
      for (const r of results) { log(S, r.who, r.line); if (S.crew.find(c => c.id === r.who)) speak(S.crew.find(c => c.id === r.who), r.line); }
      if (addressee) S.lastTalk = { kind: "crew", id: addressee.id, t: S.t, gaze: at.gaze };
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
    📍 ${esc(locLine())}<br>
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
let last = performance.now(), saveT = 0, epBusy = false, tableT = 9;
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
  handleNav(ev);
  if (ev.awayBack) awayBack(ev.awayBack);
  tableT += dt; if (tableT > 0.25) { tableT = 0; tableGeo = drawMap(tableCanvas, S, { small: true, t: now / 1000, view: tableView(), hover: tableHover }); tableTex.needsUpdate = true; renderStatusBoxes(); }
  tableTipTick();
  goalLoop(dt);
  tickMap(now / 1000);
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
async function newEpisode(forced) {
  thinking("💭 Something's happening aboard…");
  epBusy = true;
  const kinds = ["contagion", "infestation"], kind = forced || kinds[Math.floor(rand() * 2)];
  let fl = null;
  if (aiOk) { try { fl = await flavourEpisode(kind, kind === "vessel" ? "an unknown ship appears; its intent is unknown" : EPISODES[kind].truth()); } catch {} }
  if (fl) fl.opening = String(fl.opening || "").slice(0, 240);
  startEpisode(S, kind, fl);
  const helm = S.crew.find(c => c.id === "helm"); if (helm && !helm.dead) speak(helm, S.log.slice(-1)[0].text);
  vsImage = null; maybeGenerateVesselImage();
  epBusy = false; thinking("");
}

// ---------------------------------------------------------------- exploring: things the sensors find get written by the AI when you get there
const surveying = new Set();
async function ensureSystem(key, announce) {
  const nav = S.nav; if (nav.systems[key] || surveying.has(key)) return;
  const [x, y] = key.split(",").map(Number), star = starAt(S.seed, x, y); if (!star) return;
  surveying.add(key);
  const here = () => nav.at === key && !nav.course;
  if (announce) thinking(`🔭 ${S.crew.find(c => c.id === "science")?.name || "Science"} is surveying the system…`);
  const facts = planetsFor(S.seed, star);
  let sys = null;
  const names = JSON.parse(JSON.stringify(systemNames(S.seed, key)));
  { // the galaxy is endless, so two far-apart systems can roll the same name: the later one gets a suffix
    const taken = new Set(Object.values(nav.systems).flatMap(v => [v.name, ...(v.planets || []).map(p => p.name)]).filter(Boolean).map(n => n.toLowerCase()));
    if (taken.has(names.name.toLowerCase())) { const old = names.name, suf = ["Beta", "Gamma", "Delta", "Minor", "Reach", "Far"].find(s2 => !taken.has(`${old} ${s2}`.toLowerCase())) || String(x); names.name = `${old} ${suf}`; names.planets.forEach(p => { if (p.name.startsWith(old + " ")) p.name = names.name + p.name.slice(old.length); }); }
    names.planets.forEach((p, i) => { if (taken.has(p.name.toLowerCase())) p.name = `${names.name} ${["I", "II", "III", "IV", "V", "VI"][i]}`; });
  }
  if (aiOk && facts.length) { try { sys = await describeSystem(star, facts, names, textSeed(S.seed, key)); } catch (e) { console.warn("survey failed", e); } }
  if (!sys) sys = { name: names.name, star_desc: star.name, summary: facts.length ? `${facts.length} planets, not yet catalogued in detail.` : "No planets - just the star.", planets: facts.map((p, i) => ({ ...p, name: names.planets[i].name, species: names.planets[i].species || undefined, desc: "", look: p.kind, resources: [], history: "" })) };
  nav.systems[key] = sys; surveying.delete(key);
  if (announce) thinking("");
  if (here()) {
    const sci = S.crew.find(c => c.id === "science" && !c.dead) || S.crew.find(c => !c.dead);
    const inhabited = sys.planets.find(p => p.civilization);
    const line = `Survey complete: the ${sys.name} system. ${sys.summary}${inhabited ? ` Captain - ${inhabited.name} is inhabited. ${inhabited.civilization}.` : ""}`;
    log(S, sci?.id || "sys", `${sci?.name || "Science"}: ${line}`); if (sci) speak(sci, line);
    renderLog();
  }
  refreshMapInfo();
}
function handleNav(ev) {
  const nav = S.nav; if (!nav) return;
  // start surveying the destination while we're still at warp, so it's ready when we arrive
  if (nav.course?.key && /^\d+,\d+$/.test(nav.course.key)) ensureSystem(nav.course.key, false);
  if (ev.arrived) {
    const sys = nav.systems[ev.arrived], helm = S.crew.find(c => c.id === "helm" && !c.dead);
    const line = sys ? `Dropping out of warp. We're in the ${sys.name} system.` : "Dropping out of warp. Uncharted system - sensors are taking a look.";
    log(S, "helm", `${helm?.name || "Helm"}: ${line}`); if (helm) speak(helm, line);
    if (!sys) ensureSystem(ev.arrived, true);
    else { const sci = S.crew.find(c => c.id === "science" && !c.dead); const inh = sys.planets.find(p => p.civilization); const l2 = `${sys.summary}${inh ? ` ${inh.name} is inhabited - ${inh.civilization}.` : ""}`; if (sci) { log(S, sci.id, `${sci.name}: ${l2}`); speak(sci, l2); } }
    refreshMapInfo(); renderLog();
  }
  if (ev.lostContact) { log(S, "helm", "We've lost the contact, Captain - it's gone off sensors."); refreshMapInfo(); }
  if (ev.arrivedEmpty) { log(S, "helm", "We're out of warp. Nothing here but empty space."); refreshMapInfo(); }
  if (ev.newContact) { log(S, "sys", "Long-range sensors: an unidentified ship nearby. (It's on the star map - M.)"); sfx("beep"); }
  if (ev.encounter && !epBusy) meetContact(ev.encounter);
  if (ev.incident && !epBusy) newEpisode(ev.incident);
}
async function meetContact(ct) {
  epBusy = true; thinking("📡 Identifying the ship ahead…");
  let fl = null;
  if (aiOk && !ct.name) { try { fl = await describeContact(ct.kind, S.nav.systems[S.nav.at]?.name); } catch {} }
  startEncounter(S, ct, fl);
  const helm = S.crew.find(c => c.id === "helm"); if (helm && !helm.dead) speak(helm, S.log.slice(-1)[0].text);
  vsImage = null; vsImageKey = ""; maybeGenerateVesselImage();
  epBusy = false; thinking(""); renderLog();
}
function setCourseTo(key) {
  const res = applyOrder(S, { addressee: "helm", order: "set_course", destKey: key, destination: "" }, true, "set course", { pos: S.player.pos });
  for (const r of res) { log(S, r.who, r.line); const c = S.crew.find(c => c.id === r.who); if (c) speak(c, r.line); }
  renderLog();
}
function orbitFromMap(planetName) {
  const res = applyOrder(S, { addressee: "helm", order: "enter_orbit", destination: planetName }, true, `orbit ${planetName}`, { pos: S.player.pos });
  for (const r of res) { log(S, r.who, r.line); const c = S.crew.find(c => c.id === r.who); if (c) speak(c, r.line); }
  renderLog();
}

// ---------------------------------------------------------------- fabricator + inventory
const FAB_WORDS = /^(computer|fabricator|replicator|fabricate|replicate|make me|make a|make an|i('d| would) like|give me|can i (get|have)|one\b|a cup|a glass|a plate)/i;
const FAB_PREFIX = /^(computer|fabricator|replicator)[,:]?\s*/i;
function openFabricator() { document.exitPointerLock(); $("fabPanel").classList.remove("hidden"); $("fabInput").value = ""; $("fabInput").focus(); }
$("fabForm").addEventListener("submit", e => { e.preventDefault(); const t = $("fabInput").value.trim(); $("fabPanel").classList.add("hidden"); $("fabInput").blur(); if (t) doFabricate(t); });
async function doFabricate(request) {
  if (busy) return;
  log(S, "you", `Fabricator: ${request}`); renderLog();
  if (!aiOk) { log(S, "sys", "The fabricator's pattern computer (the local AI) isn't running."); renderLog(); return; }
  busy = true; thinking("⚙️ The fabricator is working out the pattern…");
  const tr = { text: `fabricate: ${request}`, time: clock(S.t), ctx: { request } }; traces.unshift(tr);
  try {
    const spec = await fabricateSpec(request); tr.raw = spec; tr.ms = lastCall?.ms;
    const r = fabricate(S, spec, request); tr.result = r;
    log(S, r.ok ? "good" : "sys", r.msg);
    if (r.ok) { sfx("beep"); fabGlow.material.emissiveIntensity = 3; setTimeout(() => fabGlow.material.emissiveIntensity = 0.6, 900); }
  } catch (err) { log(S, "sys", `Fabricator error: ${err.message}`); tr.error = err.message; }
  busy = false; thinking(""); renderLog(); renderDebug(); renderInventory();
}
function toggleInventory() { $("invPanel").classList.toggle("hidden"); renderInventory(); if (!$("invPanel").classList.contains("hidden")) document.exitPointerLock(); }
function renderInventory() {
  const inv = S?.inventory || [];
  $("invList").innerHTML = inv.length ? inv.map((it, i) => `<div class=invrow><span class=ie>${esc(it.emoji)}</span><div><b>${esc(it.name)}</b><br><span class=dim>${esc(it.desc)}</span></div><button data-i=${i} data-a=use>${it.kind === "drink" ? "Drink" : it.kind === "food" ? "Eat" : it.kind === "medical" ? "Use" : "Look"}</button><button data-i=${i} data-a=drop>Drop</button></div>`).join("") : "<p class=dim>Nothing. Make things at the fabricator in the mess hall, then pick them up with E.</p>";
}
$("invList").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.i; toast(b.dataset.a === "use" ? useInventoryItem(S, i) : dropInventoryItem(S, i)); if (b.dataset.a === "use") sfx("gulp"); renderInventory(); });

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
    S = newState(bios, galaxySeed());
    log(S, "sys", "You are the captain of the survey ship Halcyon, sent to chart unexplored space. Walk the ship, talk to your crew (T), give orders (\"comm\" reaches anyone). The star map is on the bridge table (or press M); the button on the desk in front of your chair puts it on the viewscreen. Orbit a planet and send an away team down, or give a standing order (\"keep exploring until you find a habitable planet\"). The fabricator is in the mess hall.");
  }
  yaw = 0; $("overlay").classList.add("hidden");
  $("crewList").innerHTML = S.crew.map(c => `<div class="crewcard"><b>${c.emoji} ${esc(c.name)}</b> <span class="dim">${esc(c.role)}, ${c.age}</span><br>${esc(c.background)}<br><i>${esc(c.personality)}${c.quirk ? " · " + esc(c.quirk) : ""}</i></div>`).join("");
  lastLogLen = -1; renderLog();
  maybeGenerateVesselImage();
  if (S.nav?.at) ensureSystem(S.nav.at, true); // first look around the system we start in
}
$("newGame").onclick = () => { if (confirm("Start a new game with a new crew?")) boot(true); };
$("crewBtn").onclick = () => $("crewPanel").classList.toggle("hidden");
requestAnimationFrame(frame);
boot(false);
// step(sec): advance the simulation by hand (debugging, or when the tab isn't drawing)
function step(sec = 1) { for (let i = 0; i < sec * 10; i++) { const ev = {}; tick(S, 0.1, ev); handleNav(ev); if (ev.awayBack) awayBack(ev.awayBack); goalLoop(0.1); } renderLog(); }
window.halcyon = { look: (y, p) => { yaw = y; pitch = p; }, toggleViewscreenMap, get S() { return S; }, speakCommand, traces, newEpisode, setCourseTo, doFabricate, openMap, ensureSystem, step, paintViewscreen, drawMap };
initMap({ getS: () => S, onCourse: k => setCourseTo(k), onOrbit: n => orbitFromMap(n), onAway: n => mapOrder("send_away_team", n), onHeading: p => sayLines(flyHeading(S, p)), onFlyPlan: () => sayLines(flyPlan(S)) });
function sayLines(res) { for (const r of res) { log(S, r.who, r.who === "sys" ? r.line : `${S.crew.find(c => c.id === r.who)?.name || "Helm"}: ${r.line}`); const c = S.crew.find(c => c.id === r.who); if (c) speak(c, r.line); } renderLog(); refreshMapInfo(); }
function mapOrder(order, dest) { sayLines(applyOrder(S, { addressee: "science", order, destination: dest }, true, `${order} ${dest}`, { pos: S.player.pos }).map(r => ({ who: r.who, line: r.line.replace(/^[^:]+:\s*/, "") }))); }
// ---------------------------------------------------------------- standing orders and away teams (run from the frame loop)
let goalBusy = false, goalT = 0;
async function goalLoop(dt) {
  goalT += dt; if (goalT < 2 || !S.goal || goalBusy) return; goalT = 0;
  if (!S.goal.crit) {
    goalBusy = true; thinking("🧭 Working out what to look for…");
    try { S.goal.crit = aiOk ? await parseGoal(S.goal.text) : guessGoal(S.goal.text); } catch { S.goal && (S.goal.crit = guessGoal(S.goal.text)); }
    goalBusy = false; thinking(""); return;
  }
  const V = S.vessel, live = V && !["gone", "destroyed"].includes(V.state);
  if (busy || epBusy || live || (S.episode && !S.episode.done)) return;
  sayLines(goalStep(S));
}
async function awayBack(r) {
  const lead = S.crew.find(c => c.id === r.leader) || S.crew.find(c => !c.dead);
  let rep = null;
  if (aiOk && r.planet) { thinking(`📡 ${lead?.name || "The away team"} is reporting in…`); try { rep = await awayReport(lead, r.planet, r.sysName, r.purpose, r.outcome); } catch (e) { console.warn(e); } thinking(""); }
  const line = rep?.report || `Shuttle's back aboard, Captain. ${r.outcome.join(" ")}`;
  log(S, lead?.id || "sys", `${lead?.name || "Away team"} (comm): ${line}`); if (lead && !lead.dead) speak(lead, line);
  if (r.planet) (r.planet.missions ||= []).push(`${clock(S.t)} - ${rep?.log_entry || r.outcome.join(" ")}`);
  if (lead) lead.memory.push(`Captain sent me to ${r.planet?.name}. ${line}`);
  renderLog(); refreshMapInfo();
}
function renderStatusBoxes() {
  const A = S.away && !S.away.done ? S.away : null;
  $("awayBox").classList.toggle("hidden", !A);
  if (A) $("awayBox").innerHTML = `👥 <b>Away team on ${esc(A.planet)}</b><br><span class=dim>${A.crew.map(id => esc(S.crew.find(c => c.id === id)?.name.split(" ")[0] || id)).join(", ")} · back in ${Math.max(0, Math.round(A.end - S.t))} s · "comm" to talk, "recall the team"</span>`;
  $("goalBox").classList.toggle("hidden", !S.goal);
  if (S.goal) $("goalBox").innerHTML = `🔁 <b>Standing order</b><br>${esc(S.goal.text)}<br><span class=dim>${S.goal.crit ? `${Object.keys(S.goal.checked).length} systems checked` : "working out criteria…"} · "cancel the search" to stop</span>`;
}
function locLine() {
  const nav = S.nav; if (!nav) return "";
  const star = currentStar(S.seed, nav), sys = star && nav.systems[star.key];
  if (nav.course) { const e = courseSeconds(nav, nav.course); return `Warp → ${nav.course.name}${nav.course.heading != null ? "" : ` (${e < 90 ? e + " s" : Math.round(e / 60) + " min"})`}`; }
  if (sys && nav.orbit != null) return `Orbiting ${sys.planets[nav.orbit]?.name} · ${sys.name}`;
  if (sys) return `${sys.name} system`;
  if (star) return `Uncharted ${star.name}`;
  return "Deep space";
}
$("mapBtn").onclick = () => openMap();
// The galaxy seed: same seed = same stars, planets and names for everyone (and the same survey text on the same AI model).
// Start a new game with ?galaxy=12345 (or any word) in the address to fly someone else's galaxy.
function galaxySeed() {
  const q = new URLSearchParams(location.search).get("galaxy");
  if (!q) return Date.now() % 1e9;
  if (/^\d+$/.test(q)) return Number(q) % 1e9;
  let h = 2166136261; for (const ch of q) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) % 1e9;
}
