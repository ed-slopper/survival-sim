// The star map: one drawing routine used for the bridge table (small) and the full-screen map (M or click the table).
// Fog covers every sector the sensors haven't reached; your trail, course, known stars and ship contacts are drawn on top.
import { GRID, starAt, keyOf, isRevealed, etaSeconds, planetsFor } from "./galaxy.js";
import { cachedScene } from "/js/imagegen.js";

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let fog = null, fogKey = "";
function fogLayer(S, W, H, cs) {
  const key = `${Object.keys(S.nav.revealed).length}:${W}x${H}`;
  if (fog && fogKey === key) return fog;
  fog = document.createElement("canvas"); fog.width = W; fog.height = H; fogKey = key;
  const g = fog.getContext("2d");
  const raw = document.createElement("canvas"); raw.width = W; raw.height = H; const r = raw.getContext("2d");
  for (let x = 0; x < GRID.w; x++) for (let y = 0; y < GRID.h; y++) {
    if (isRevealed(S.nav, x, y)) continue;
    r.fillStyle = "#0b111c"; r.fillRect(x * cs - 2, y * cs - 2, cs + 4, cs + 4);
    // lumpy cloud so it reads as fog, not a black box
    for (let i = 0; i < 4; i++) { const a = Math.sin(x * 12.9 + y * 78.2 + i * 3.1) * 43758.5 % 1; const b = Math.sin(x * 39.3 + y * 11.7 + i * 7.7) * 24634.6 % 1;
      r.fillStyle = `rgba(${40 + Math.abs(a) * 30},${50 + Math.abs(b) * 30},${70 + Math.abs(a) * 40},0.55)`; r.beginPath(); r.arc((x + Math.abs(a)) * cs, (y + Math.abs(b)) * cs, cs * (0.35 + Math.abs(a * b)), 0, 7); r.fill(); }
  }
  g.filter = `blur(${Math.max(2, cs * 0.35)}px)`; g.drawImage(raw, 0, 0); g.filter = "none";
  return fog;
}

export function drawMap(cv, S, { small = false, hover = null, selected = null, t = 0 } = {}) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, nav = S.nav;
  const cs = Math.min(W / GRID.w, H / GRID.h), ox = (W - cs * GRID.w) / 2, oy = (H - cs * GRID.h) / 2;
  const P = p => [ox + p[0] * cs, oy + p[1] * cs];
  g.save(); g.fillStyle = "#03060d"; g.fillRect(0, 0, W, H); g.translate(ox, oy);
  // grid
  g.strokeStyle = "rgba(90,140,200,.12)"; g.lineWidth = 1;
  for (let x = 0; x <= GRID.w; x++) { g.beginPath(); g.moveTo(x * cs, 0); g.lineTo(x * cs, GRID.h * cs); g.stroke(); }
  for (let y = 0; y <= GRID.h; y++) { g.beginPath(); g.moveTo(0, y * cs); g.lineTo(GRID.w * cs, y * cs); g.stroke(); }
  if (!small) { g.fillStyle = "rgba(120,160,210,.35)"; g.font = `${Math.max(9, cs * 0.22)}px monospace`; for (let x = 0; x < GRID.w; x += 2) g.fillText(x, x * cs + 2, 10); for (let y = 0; y < GRID.h; y += 2) g.fillText(y, 2, y * cs + 20); }
  // stars in revealed sectors
  for (let x = 0; x < GRID.w; x++) for (let y = 0; y < GRID.h; y++) {
    if (!isRevealed(nav, x, y)) continue;
    const st = starAt(S.seed, x, y); if (!st) continue;
    const [px, py] = [st.pos[0] * cs, st.pos[1] * cs], sys = nav.systems[st.key];
    const glow = g.createRadialGradient(px, py, 0, px, py, cs * 0.45); glow.addColorStop(0, st.color); glow.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(px, py, cs * 0.45, 0, 7); g.fill();
    g.fillStyle = st.color; g.beginPath(); g.arc(px, py, Math.max(1.5, cs * 0.09), 0, 7); g.fill();
    if (nav.visited[st.key]) { g.strokeStyle = "rgba(140,230,255,.7)"; g.lineWidth = 1.2; g.beginPath(); g.arc(px, py, cs * 0.22, 0, 7); g.stroke(); }
    if (sys?.planets?.some(p => p.civilization)) { g.fillStyle = "#7f7"; g.fillRect(px + cs * 0.2, py - cs * 0.28, Math.max(2, cs * 0.08), Math.max(2, cs * 0.08)); }
    if ((selected === st.key || hover === st.key)) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.strokeRect(x * cs + 1, y * cs + 1, cs - 2, cs - 2); }
    if (!small && sys?.name) { g.fillStyle = "#cfe3ff"; g.font = `${Math.max(9, cs * 0.24)}px system-ui`; g.fillText(sys.name, px + cs * 0.22, py + cs * 0.38); }
  }
  // fog over everything unexplored
  g.drawImage(fogLayer(S, Math.ceil(cs * GRID.w), Math.ceil(cs * GRID.h), cs), 0, 0);
  // where we've been
  if (nav.trail.length > 1) {
    g.strokeStyle = "rgba(90,200,255,.75)"; g.lineWidth = small ? 1.5 : 2; g.beginPath();
    nav.trail.forEach((p, i) => i ? g.lineTo(p[0] * cs, p[1] * cs) : g.moveTo(p[0] * cs, p[1] * cs));
    g.lineTo(nav.pos[0] * cs, nav.pos[1] * cs); g.stroke();
  }
  // where we're going
  if (nav.course) { g.setLineDash([5, 5]); g.strokeStyle = "rgba(255,220,120,.85)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(nav.pos[0] * cs, nav.pos[1] * cs); g.lineTo(nav.course.to[0] * cs, nav.course.to[1] * cs); g.stroke(); g.setLineDash([]); }
  // other ships (only where sensors reach)
  for (const c of nav.contacts) {
    const [x, y] = [Math.floor(c.pos[0]), Math.floor(c.pos[1])]; if (!isRevealed(nav, x, y) || c.met) continue;
    const [px, py] = [c.pos[0] * cs, c.pos[1] * cs], r = Math.max(3, cs * 0.14);
    g.fillStyle = c.scanned && c.kind === "pirates" ? "#f66" : "#ffb84a"; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py + r); g.lineTo(px - r, py + r); g.closePath(); g.fill();
    if (selected === c.id || hover === c.id) { g.strokeStyle = "#fff"; g.beginPath(); g.arc(px, py, r * 2, 0, 7); g.stroke(); }
    if (!small) { g.fillStyle = "#ffd9a0"; g.font = `${Math.max(9, cs * 0.22)}px system-ui`; g.fillText(c.name || "unknown contact", px + r + 3, py + 4); }
  }
  // us
  const [sx, sy] = [nav.pos[0] * cs, nav.pos[1] * cs], pulse = 0.5 + 0.5 * Math.sin(t * 4);
  g.strokeStyle = `rgba(120,255,200,${0.4 + pulse * 0.5})`; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, cs * (0.3 + pulse * 0.15), 0, 7); g.stroke();
  g.fillStyle = "#7fffd0"; g.beginPath(); g.arc(sx, sy, Math.max(2.5, cs * 0.1), 0, 7); g.fill();
  if (!small) { g.fillStyle = "#7fffd0"; g.font = `bold ${Math.max(10, cs * 0.25)}px system-ui`; g.fillText("HALCYON", sx + cs * 0.3, sy - cs * 0.3); }
  g.restore();
  return { cs, ox, oy };
}

// what is under the mouse on the big map
function hitTest(S, mx, my, geo) {
  const x = (mx - geo.ox) / geo.cs, y = (my - geo.oy) / geo.cs, nav = S.nav;
  const ct = nav.contacts.find(c => !c.met && isRevealed(nav, Math.floor(c.pos[0]), Math.floor(c.pos[1])) && Math.hypot(c.pos[0] - x, c.pos[1] - y) < 0.35);
  if (ct) return { kind: "contact", id: ct.id, c: ct };
  const cx = Math.floor(x), cy = Math.floor(y);
  if (cx < 0 || cy < 0 || cx >= GRID.w || cy >= GRID.h) return null;
  if (!isRevealed(nav, cx, cy)) return { kind: "fog", id: keyOf(cx, cy) };
  const st = starAt(S.seed, cx, cy);
  return st ? { kind: "star", id: st.key, st } : { kind: "empty", id: keyOf(cx, cy) };
}

// ---------------------------------------------------------------- the full-screen map
let ui = null;
export function initMap(opts) { ui = { ...opts, hover: null, selected: null, geo: null };
  const cv = document.getElementById("mapCanvas");
  cv.addEventListener("mousemove", e => { const r = cv.getBoundingClientRect(); const h = ui.geo && hitTest(ui.getS(), (e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height, ui.geo); ui.hover = h?.id || null; tip(h, e); });
  cv.addEventListener("mouseleave", () => { ui.hover = null; tip(null); });
  cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(); const h = ui.geo && hitTest(ui.getS(), (e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height, ui.geo); if (h && h.kind !== "fog") { ui.selected = h.id; ui.selKind = h.kind; renderInfo(); } else if (h) { ui.selected = h.id; ui.selKind = "fog"; renderInfo(); } });
  document.getElementById("mapClose").onclick = closeMap;
  document.getElementById("mapInfo").addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    if (b.dataset.act === "course") ui.onCourse(b.dataset.key);
    if (b.dataset.act === "orbit") ui.onOrbit(b.dataset.planet);
    if (b.dataset.act === "planet") { ui.planet = +b.dataset.i; renderInfo(); }
    if (b.dataset.act === "back") { ui.planet = null; renderInfo(); }
    setTimeout(renderInfo, 50);
  });
}
export const mapOpen = () => !document.getElementById("mapPanel").classList.contains("hidden");
export function openMap() {
  const S = ui.getS(); document.exitPointerLock();
  document.getElementById("mapPanel").classList.remove("hidden");
  ui.selected = S.nav.at || null; ui.selKind = S.nav.at ? "star" : null; ui.planet = S.nav.orbit;
  renderInfo();
}
export function closeMap() { document.getElementById("mapPanel").classList.add("hidden"); tip(null); }
export function tickMap(t) {
  if (!ui || !mapOpen()) return;
  const cv = document.getElementById("mapCanvas"), r = cv.getBoundingClientRect();
  if (cv.width !== Math.round(r.width) || cv.height !== Math.round(r.height)) { cv.width = Math.round(r.width); cv.height = Math.round(r.height); fog = null; }
  ui.geo = drawMap(cv, ui.getS(), { hover: ui.hover, selected: ui.selected, t });
}
export const refreshMapInfo = () => { if (ui && mapOpen()) renderInfo(); };

function tip(h, e) {
  const el = document.getElementById("mapTip"); if (!h || h.kind === "empty") { el.classList.add("hidden"); return; }
  const S = ui.getS();
  let html = "";
  if (h.kind === "fog") html = "<b>Uncharted</b><br><span class=dim>Beyond sensor range. Fly closer to see what's there.</span>";
  if (h.kind === "star") { const sys = S.nav.systems[h.st.key]; html = `<b>${esc(sys?.name || "Unexplored system")}</b><br>${esc(h.st.name)} · sector ${h.st.key}<br><span class=dim>${sys ? `${sys.planets.length} planets${sys.planets.some(p => p.civilization) ? " · inhabited" : ""}` : `${S.nav.visited[h.st.key] ? "visited" : "not yet visited"} · ETA ${etaSeconds(S.nav, h.st.pos)} s`}</span>`; }
  if (h.kind === "contact") html = `<b>${esc(h.c.name || "Unidentified ship")}</b><br><span class=dim>${h.c.name ? esc(h.c.look || "") : "A ship on long-range sensors. Close in to identify it."}<br>ETA ${etaSeconds(S.nav, h.c.pos)} s</span>`;
  el.innerHTML = html; el.classList.remove("hidden");
  el.style.left = Math.min(innerWidth - 280, e.clientX + 14) + "px"; el.style.top = (e.clientY + 14) + "px";
}

function renderInfo() {
  const S = ui.getS(), nav = S.nav, el = document.getElementById("mapInfo");
  const here = nav.course ? `At warp → ${esc(nav.course.name)} (${etaSeconds(nav, nav.course.to)} s)` : nav.at ? `In the ${esc(nav.systems[nav.at]?.name || "unexplored")} system` : "Deep space";
  let html = `<div class=dim>${here} · ${Object.keys(nav.visited).length} systems visited</div>`;
  if (!ui.selected) { el.innerHTML = html + "<p>Click a star or a ship. Unexplored space is fogged until your sensors reach it.</p>"; return; }
  if (ui.selKind === "fog") { el.innerHTML = html + `<h3>Uncharted sector ${esc(ui.selected)}</h3><p class=dim>No sensor data.</p><button data-act=course data-key="${ui.selected}">Set course</button>`; return; }
  if (ui.selKind === "empty") { el.innerHTML = html + `<h3>Sector ${esc(ui.selected)}</h3><p class=dim>Empty space.</p><button data-act=course data-key="${ui.selected}">Set course</button>`; return; }
  if (ui.selKind === "contact") {
    const c = nav.contacts.find(c => c.id === ui.selected); if (!c) { ui.selected = null; return renderInfo(); }
    el.innerHTML = html + `<h3>🛸 ${esc(c.name || "Unidentified ship")}</h3><p>${c.name ? esc(c.look) : "Too far to identify. Close in to see who they are."}</p><button data-act=course data-key="${c.id}">Intercept (${etaSeconds(nav, c.pos)} s)</button>`; return;
  }
  const [x, y] = ui.selected.split(",").map(Number), st = starAt(S.seed, x, y), sys = nav.systems[ui.selected];
  if (!st) { el.innerHTML = html; return; }
  const isHere = nav.at === st.key && !nav.course;
  html += `<h3>${esc(sys?.name || "Unexplored system")}</h3><div class=dim>${esc(sys?.star_desc || st.name)} · sector ${st.key}</div>`;
  if (!sys) {
    html += `<p>${nav.visited[st.key] ? "Survey in progress…" : `Long-range sensors: a ${esc(st.name)}. Go there to survey it.`}</p>`;
    if (!isHere) html += `<button data-act=course data-key="${st.key}">Set course (${etaSeconds(nav, st.pos)} s)</button>`;
    el.innerHTML = html; return;
  }
  if (ui.planet != null && sys.planets[ui.planet]) {
    const p = sys.planets[ui.planet];
    html += `<button data-act=back>← ${esc(sys.name)}</button><h3>🪐 ${esc(p.name)}</h3><div class=pimg id=pimg>${pics.get(pk(sys, p)) ? `<img src="${pics.get(pk(sys, p))}">` : "<span class=dim>picture…</span>"}</div>
      <p>${esc(p.desc)}</p><table class=stats><tr><td>Type</td><td>${esc(p.kind)}</td></tr><tr><td>Gravity</td><td>${p.gravity_g} g</td></tr><tr><td>Surface</td><td>${p.surface_temp_c} °C</td></tr><tr><td>Atmosphere</td><td>${esc(p.atmosphere)}</td></tr><tr><td>Water</td><td>${esc(p.water)}</td></tr><tr><td>Moons</td><td>${p.moons}</td></tr><tr><td>Life</td><td>${esc(p.life)}</td></tr>${p.civilization ? `<tr><td>Civilisation</td><td>${esc(p.civilization)}</td></tr>` : ""}<tr><td>Resources</td><td>${esc((p.resources || []).join(", ") || "-")}</td></tr></table>
      ${p.history ? `<p><b>History.</b> ${esc(p.history)}</p>` : ""}
      ${p.species ? `<h4>👽 ${esc(p.species)}</h4><div class=pimg id=simg>${pics.get("s" + pk(sys, p)) ? `<img src="${pics.get("s" + pk(sys, p))}">` : "<span class=dim>picture…</span>"}</div><p>${esc(p.species_look)}</p><p>${esc(p.culture)}</p><p><i>${esc(p.attitude)}</i></p>` : ""}
      ${isHere ? `<button data-act=orbit data-planet="${esc(p.name)}">${nav.orbit === p.i ? "In orbit" : "Enter orbit"}</button>` : `<button data-act=course data-key="${st.key}">Set course (${etaSeconds(nav, st.pos)} s)</button>`}`;
    el.innerHTML = html;
    loadPics(sys, p);
    return;
  }
  html += `<p>${esc(sys.summary)}</p><div class=plist>${sys.planets.map(p => `<button data-act=planet data-i=${p.i}>🪐 <b>${esc(p.name)}</b> <span class=dim>${esc(p.kind)}${p.civilization ? " · 👽 inhabited" : p.life !== "none" ? " · 🌱 life" : ""}${nav.orbit === p.i && isHere ? " · in orbit" : ""}</span></button>`).join("")}</div>`;
  if (!isHere) html += `<button data-act=course data-key="${st.key}">Set course (${etaSeconds(nav, st.pos)} s)</button>`;
  el.innerHTML = html;
}
// pictures live here (and in IndexedDB), not in the save file
const pics = new Map(), pk = (sys, p) => `${sys.name}:${p.i}`;
export function planetPrompt(p) { return `photograph of a planet seen from orbit, ${p.look || p.kind}, ${p.kind}, black space, stars, realistic, highly detailed, NASA photo`; }
async function loadPics(sys, p) {
  const want = [];
  if (!pics.get(pk(sys, p))) want.push(cachedScene(`planet:${sys.name}:${p.i}`, planetPrompt(p), 768, 384).then(u => { if (u) { pics.set(pk(sys, p), u); const el = document.getElementById("pimg"); if (el) el.innerHTML = `<img src="${u}">`; } }));
  if (p.species && !pics.get("s" + pk(sys, p))) want.push(cachedScene(`species:${sys.name}:${p.i}`, `portrait photograph of an alien being, ${p.species_look}, wearing clothing of their culture, realistic, detailed, natural light`, 512, 512).then(u => { if (u) { pics.set("s" + pk(sys, p), u); const el = document.getElementById("simg"); if (el) el.innerHTML = `<img src="${u}">`; } }));
  await Promise.all(want);
}
