// The star map: one drawing routine for the bridge table, the viewscreen and the full-screen map (M, the table, the desk button).
// It can be zoomed (scroll) and dragged. Fog covers every sector the sensors haven't reached. Zoom right into a surveyed
// system and its planets appear on their orbits; zoom closer still and each planet gets a generated picture.
// Plot mode: left click lays waypoints, right click deletes one, "Fly plotted course" follows them.
import { GRID, starAt, keyOf, isRevealed, etaSeconds, courseSeconds } from "./galaxy.js";
import { cachedScene } from "/js/imagegen.js";

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmtT = s => s < 90 ? `${s} s` : `${Math.round(s / 60)} min`;
const hsh = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };

// soft fog tiles (a few variants), drawn a bit bigger than a sector so neighbours blend into cloud
const fogTiles = [0, 1, 2, 3].map(v => {
  const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
  const rg = g.createRadialGradient(48, 48, 8, 48, 48, 48); rg.addColorStop(0, "rgba(13,19,32,1)"); rg.addColorStop(0.55, "rgba(13,19,32,.97)"); rg.addColorStop(1, "rgba(13,19,32,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 96, 96);
  g.filter = "blur(6px)";
  for (let i = 0; i < 7; i++) { const a = hsh(v, i, 1), b = hsh(v, i, 2); g.fillStyle = `rgba(${45 + a * 35},${55 + b * 30},${80 + a * 45},.16)`; g.beginPath(); g.arc(20 + a * 56, 20 + b * 56, 10 + hsh(v, i, 3) * 16, 0, 7); g.fill(); }
  return c;
});

// where each planet sits around its star when zoomed in (sector units; fixed per system so clicks line up)
export function planetSpots(st, sys) {
  return (sys?.planets || []).map((p, i) => { const r = Math.min(0.47, 0.035 * Math.pow(1.68, i) * (0.9 + hsh(st.x, st.y, i + 50) * 0.2)), a = hsh(st.x, st.y, i) * 6.283; /* roughly geometric spacing, like real systems */ return { p, i, x: st.pos[0] + Math.cos(a) * r, y: st.pos[1] + Math.sin(a) * r, r }; });
}
const planetPx = (cs, p) => Math.max(2.5, cs * (p.type === "gas" ? 0.03 : 0.018));
const PCOL = { barren: "#8a857c", gas: "#d9b38c", ice: "#dfeefa", desert: "#d8a05a", lava: "#ff6a2a", toxic: "#e8d79a", ocean: "#2b66b8", garden: "#4f9f5a" };

// view = { cx, cy, cs }: the sector at the centre and pixels per sector. Returns geo for hit tests.
export function fitView(W, H) { const cs = Math.min(W / GRID.w, H / GRID.h); return { cx: GRID.w / 2, cy: GRID.h / 2, cs }; }
export function drawMap(cv, S, { small = false, hover = null, selected = null, t = 0, view = null, plotting = false } = {}) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, nav = S.nav;
  const v = view || fitView(W, H), cs = v.cs, ox = W / 2 - v.cx * cs, oy = H / 2 - v.cy * cs;
  const x0 = Math.floor(-ox / cs) - 1, x1 = Math.ceil((W - ox) / cs) + 1;
  const y0 = Math.floor(-oy / cs) - 1, y1 = Math.ceil((H - oy) / cs) + 1;
  g.save(); g.fillStyle = "#02040a"; g.fillRect(0, 0, W, H); g.translate(ox, oy);
  // the edge of charted space
  g.fillStyle = "#03060d"; g.fillRect(x0 * cs, y0 * cs, (x1 - x0 + 1) * cs, (y1 - y0 + 1) * cs);
  // grid (finer lines when zoomed in)
  g.strokeStyle = "rgba(90,140,200,.12)"; g.lineWidth = 1;
  for (let x = x0; x <= x1 + 1; x++) { g.beginPath(); g.moveTo(x * cs, y0 * cs); g.lineTo(x * cs, (y1 + 1) * cs); g.stroke(); }
  for (let y = y0; y <= y1 + 1; y++) { g.beginPath(); g.moveTo(x0 * cs, y * cs); g.lineTo((x1 + 1) * cs, y * cs); g.stroke(); }
  const zoomed = cs >= 110, deep = cs >= 260;
  // stars in revealed sectors (and, zoomed in, their planets)
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    if (!isRevealed(nav, x, y)) continue;
    const st = starAt(S.seed, x, y); if (!st) continue;
    const [px, py] = [st.pos[0] * cs, st.pos[1] * cs], sys = nav.systems[st.key];
    const gr = Math.min(cs * 0.45, 60);
    const glow = g.createRadialGradient(px, py, 0, px, py, gr); glow.addColorStop(0, st.color); glow.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(px, py, gr, 0, 7); g.fill();
    g.fillStyle = st.color; g.beginPath(); g.arc(px, py, Math.max(1.5, Math.min(cs * 0.09, zoomed ? cs * 0.03 : 99)), 0, 7); g.fill();
    if (!zoomed && nav.visited[st.key]) { g.strokeStyle = "rgba(140,230,255,.7)"; g.lineWidth = 1.2; g.beginPath(); g.arc(px, py, cs * 0.22, 0, 7); g.stroke(); }
    if (!zoomed && sys?.planets?.some(p => p.civilization)) { g.fillStyle = "#7f7"; g.fillRect(px + cs * 0.2, py - cs * 0.28, Math.max(2, cs * 0.08), Math.max(2, cs * 0.08)); }
    if (!zoomed && (selected === st.key || hover === st.key)) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.strokeRect(x * cs + 1, y * cs + 1, cs - 2, cs - 2); }
    if (zoomed && sys) for (const sp of planetSpots(st, sys)) {
      g.strokeStyle = "rgba(140,180,230,.18)"; g.lineWidth = 1; g.beginPath(); g.arc(px, py, sp.r * cs, 0, 7); g.stroke();
      const qx = sp.x * cs, qy = sp.y * cs, R = planetPx(cs, sp.p), img = R >= 12 && picImg(sys, sp.p);
      if (img) { g.save(); g.beginPath(); g.arc(qx, qy, R, 0, 7); g.clip(); const k = Math.min(img.width, img.height); g.drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, qx - R * 1.35, qy - R * 1.35, R * 2.7, R * 2.7); g.restore(); }
      else { const pg = g.createRadialGradient(qx - R * 0.4, qy - R * 0.4, R * 0.1, qx, qy, R); pg.addColorStop(0, "#fff"); pg.addColorStop(0.25, PCOL[sp.p.type] || "#999"); pg.addColorStop(1, "#111"); g.fillStyle = pg; g.beginPath(); g.arc(qx, qy, R, 0, 7); g.fill(); }
      if (R >= 12 && !img && onScreen(qx + ox, qy + oy, W, H)) wantPic(sys, sp.p);
      if (nav.orbit === sp.i && nav.at === st.key && !nav.course) { g.strokeStyle = "#7fffd0"; g.setLineDash([3, 3]); g.beginPath(); g.arc(qx, qy, R + 5, 0, 7); g.stroke(); g.setLineDash([]); }
      if (hover === `${st.key}#${sp.i}` || selected === `${st.key}#${sp.i}`) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(qx, qy, R + 3, 0, 7); g.stroke(); }
      if (sp.p.away?.length) { g.fillStyle = "#9f9"; g.font = `${Math.max(10, R * 0.6)}px system-ui`; g.fillText("👥", qx + R * 0.7, qy - R * 0.7); }
      g.fillStyle = sp.p.civilization ? "#9f9" : "#bcd"; g.font = `${Math.max(10, Math.min(16, cs * 0.03))}px system-ui`;
      g.fillText(sp.p.name, qx + R + 4, qy + 4);
    }
    if (!small && sys?.name) { g.fillStyle = "#cfe3ff"; g.font = `${zoomed ? "bold " : ""}${Math.max(9, Math.min(18, cs * 0.24))}px system-ui`; g.fillText(sys.name, px + Math.min(cs * 0.22, 14), py - (zoomed ? 12 : -cs * 0.38)); }
    else if (!small && cs > 40) { g.fillStyle = "rgba(200,220,255,.45)"; g.font = "10px system-ui"; g.fillText(nav.visited[st.key] ? "surveying…" : "unsurveyed", px + 8, py + 12); }
  }
  // fog over everything unexplored
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    if (isRevealed(nav, x, y)) continue;
    g.fillStyle = "#0d1320"; g.fillRect(x * cs - 0.5, y * cs - 0.5, cs + 1, cs + 1);
    g.drawImage(fogTiles[(x * 7 + y * 13) & 3], (x - 0.45) * cs, (y - 0.45) * cs, cs * 1.9, cs * 1.9);
  }
  const L = p => [p[0] * cs, p[1] * cs];
  // where we've been
  if (nav.trail.length) {
    g.strokeStyle = "rgba(90,200,255,.75)"; g.lineWidth = small ? 1.5 : 2; g.beginPath();
    nav.trail.forEach((p, i) => i ? g.lineTo(...L(p)) : g.moveTo(...L(p)));
    g.lineTo(...L(nav.pos)); g.stroke();
  }
  // where we're going (all legs of a plotted course)
  if (nav.course) {
    g.setLineDash([5, 5]); g.strokeStyle = "rgba(255,220,120,.85)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...L(nav.pos)); g.lineTo(...L(nav.course.to));
    for (const p of nav.course.route || []) g.lineTo(...L(p)); g.stroke(); g.setLineDash([]);
  }
  // the course being plotted
  if (nav.plan?.length) {
    g.strokeStyle = plotting ? "rgba(220,120,255,.95)" : "rgba(220,120,255,.6)"; g.lineWidth = 2; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(...L(nav.course?.to && !plotting ? nav.course.to : nav.pos));
    for (const p of nav.plan) g.lineTo(...L(p)); g.stroke(); g.setLineDash([]);
    nav.plan.forEach((p, i) => { const [a, b] = L(p); g.fillStyle = "#c7f"; g.beginPath(); g.arc(a, b, small ? 3 : 7, 0, 7); g.fill(); if (!small) { g.fillStyle = "#103"; g.font = "bold 10px system-ui"; g.fillText(i + 1, a - 3, b + 3.5); } });
  }
  // other ships (only where sensors reach)
  for (const c of nav.contacts) {
    const [x, y] = [Math.floor(c.pos[0]), Math.floor(c.pos[1])]; if (!isRevealed(nav, x, y) || c.met) continue;
    const [px, py] = L(c.pos), r = Math.max(3, Math.min(cs * 0.14, 10));
    g.fillStyle = c.scanned && c.kind === "pirates" ? "#f66" : "#ffb84a"; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py + r); g.lineTo(px - r, py + r); g.closePath(); g.fill();
    if (selected === c.id || hover === c.id) { g.strokeStyle = "#fff"; g.beginPath(); g.arc(px, py, r * 2, 0, 7); g.stroke(); }
    if (!small) { g.fillStyle = "#ffd9a0"; g.font = `${Math.max(9, Math.min(14, cs * 0.22))}px system-ui`; g.fillText(c.name || "unknown contact", px + r + 3, py + 4); }
  }
  // us
  const [sx, sy] = L(nav.pos), pulse = 0.5 + 0.5 * Math.sin(t * 4), rr = Math.min(cs * 0.3, 18);
  g.strokeStyle = `rgba(120,255,200,${0.4 + pulse * 0.5})`; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, rr * (1 + pulse * 0.5), 0, 7); g.stroke();
  g.fillStyle = "#7fffd0"; g.beginPath(); g.arc(sx, sy, Math.max(2.5, Math.min(cs * 0.1, 5)), 0, 7); g.fill();
  if (!small || W > 400) { g.fillStyle = "#7fffd0"; g.font = `bold ${Math.max(10, Math.min(14, cs * 0.25))}px system-ui`; g.fillText("HALCYON", sx + rr + 3, sy - rr); }
  g.restore();
  // coordinates along the edges
  if (!small) { g.fillStyle = "rgba(120,160,210,.5)"; g.font = "10px monospace"; const step = cs < 25 ? 4 : cs < 60 ? 2 : 1;
    for (let x = x0 - x0 % step; x <= x1; x += step) g.fillText(x, ox + x * cs + 2, 11);
    for (let y = y0 - y0 % step; y <= y1; y += step) g.fillText(y, 2, oy + y * cs + 12); }
  return { cs, ox, oy };
}
const onScreen = (x, y, W, H) => x > -50 && y > -50 && x < W + 50 && y < H + 50;

// what is under the mouse
export function hitTest(S, mx, my, geo) {
  const x = (mx - geo.ox) / geo.cs, y = (my - geo.oy) / geo.cs, nav = S.nav, cs = geo.cs;
  const ct = nav.contacts.find(c => !c.met && isRevealed(nav, Math.floor(c.pos[0]), Math.floor(c.pos[1])) && Math.hypot(c.pos[0] - x, c.pos[1] - y) * cs < 12);
  if (ct) return { kind: "contact", id: ct.id, c: ct };
  if (cs >= 110) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const cx = Math.floor(x) + dx, cy = Math.floor(y) + dy; if (!isRevealed(nav, cx, cy)) continue;
    const st = starAt(S.seed, cx, cy), sys = st && nav.systems[st.key]; if (!sys) continue;
    for (const sp of planetSpots(st, sys)) if (Math.hypot(sp.x - x, sp.y - y) * cs < planetPx(cs, sp.p) + 6) return { kind: "planet", id: `${st.key}#${sp.i}`, st, sys, p: sp.p };
  }
  const cx = Math.floor(x), cy = Math.floor(y);

  if (!isRevealed(nav, cx, cy)) return { kind: "fog", id: keyOf(cx, cy), at: [x, y] };
  const st = starAt(S.seed, cx, cy);
  if (st && (cs < 110 || Math.hypot(st.pos[0] - x, st.pos[1] - y) < 0.55)) return { kind: "star", id: st.key, st };
  return { kind: "empty", id: keyOf(cx, cy), at: [x, y] };
}
// a short description for pop-ups (map tooltip and the bridge table)
export function tipHTML(S, h) {
  if (!h || h.kind === "empty") return "";
  const nav = S.nav;
  if (h.kind === "fog") return "<b>Uncharted</b><br><span class=dim>Beyond sensor range. Fly closer to see what's there.</span>";
  if (h.kind === "star") { const sys = nav.systems[h.st.key]; return `<b>${esc(sys?.name || "Unsurveyed star")}</b><br>${esc(h.st.name)} · sector ${h.st.key}<br><span class=dim>${sys ? `${sys.planets.length} planet${sys.planets.length === 1 ? "" : "s"}${sys.planets.some(p => p.civilization) ? " · 👽 inhabited" : ""}${nav.at === h.st.key ? " · we're here" : ` · ${fmtT(etaSeconds(nav, h.st.pos))} away`}` : `${nav.visited[h.st.key] ? "visited" : "not yet visited"} · ${fmtT(etaSeconds(nav, h.st.pos))} away`}</span>`; }
  if (h.kind === "planet") { const p = h.p; return `<b>🪐 ${esc(p.name)}</b> <span class=dim>(${esc(h.sys.name)})</span><br>${esc(p.kind)} · ${p.gravity_g} g · ${p.surface_temp_c} °C<br><span class=dim>${esc(p.desc || "")}</span>${p.civilization ? `<br>👽 ${esc(p.species || "natives")} - ${esc(p.civilization)}` : p.life !== "none" ? `<br>🌱 ${esc(p.life)}` : ""}${p.away?.length ? "<br>👥 away team on the surface" : ""}`; }
  if (h.kind === "contact") return `<b>${esc(h.c.name || "Unidentified ship")}</b><br><span class=dim>${h.c.name ? esc(h.c.look || "") : "A ship on long-range sensors. Close in to identify it."}<br>${fmtT(etaSeconds(nav, h.c.pos))} away</span>`;
  return "";
}

// ---------------------------------------------------------------- the full-screen map
let ui = null;
const cvEl = () => document.getElementById("mapCanvas");
function mouseAt(e) { const cv = cvEl(), r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
export function initMap(opts) {
  ui = { ...opts, hover: null, selected: null, geo: null, view: null, plotting: false, drag: null };
  const cv = cvEl();
  cv.addEventListener("mousemove", e => {
    const [mx, my] = mouseAt(e);
    if (ui.drag) { const dx = mx - ui.drag.x, dy = my - ui.drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) ui.drag.moved = true;
      if (ui.drag.moved) { ui.view.cx = ui.drag.cx - dx / ui.view.cs; ui.view.cy = ui.drag.cy - dy / ui.view.cs; cv.classList.add("dragging"); } return; }
    const h = ui.geo && hitTest(ui.getS(), mx, my, ui.geo); ui.hover = h?.id || null; tip(h, e);
  });
  cv.addEventListener("mouseleave", () => { ui.hover = null; tip(null); });
  cv.addEventListener("mousedown", e => { if (e.button !== 0) return; const [mx, my] = mouseAt(e); ui.drag = { x: mx, y: my, cx: ui.view.cx, cy: ui.view.cy, moved: false }; });
  addEventListener("mouseup", e => {
    if (!ui.drag || e.button !== 0) return; const d = ui.drag; ui.drag = null; cv.classList.remove("dragging");
    if (d.moved || e.target !== cv) return;
    const [mx, my] = mouseAt(e), S = ui.getS();
    if (ui.plotting) { // lay a waypoint
      const x = (mx - ui.geo.ox) / ui.geo.cs, y = (my - ui.geo.oy) / ui.geo.cs;

      const h = hitTest(S, mx, my, ui.geo); // snap to a star or ship you clicked on
      const p = h?.kind === "star" ? [...h.st.pos] : h?.kind === "planet" ? [...h.st.pos] : h?.kind === "contact" ? [...h.c.pos] : [x, y];
      (S.nav.plan ||= []).push(p); planTools(); return;
    }
    const h = ui.geo && hitTest(S, mx, my, ui.geo);
    if (!h) return;
    ui.selected = h.id; ui.selKind = h.kind; ui.at = h.at || null;
    if (h.kind === "planet") { ui.selected = h.st.key; ui.selKind = "star"; ui.planet = h.p.i; ui.selPlanetId = h.id; } else { ui.planet = null; ui.selPlanetId = null; }
    renderInfo();
  });
  cv.addEventListener("contextmenu", e => { // right click: delete the nearest waypoint
    e.preventDefault(); const S = ui.getS(), plan = S.nav.plan; if (!plan?.length) return;
    const [mx, my] = mouseAt(e), x = (mx - ui.geo.ox) / ui.geo.cs, y = (my - ui.geo.oy) / ui.geo.cs;
    let best = -1, bd = 1e9; plan.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y) * ui.geo.cs; if (d < bd) { bd = d; best = i; } });
    if (bd < 30) plan.splice(best, 1); else if (ui.plotting) plan.pop();
    planTools();
  });
  cv.addEventListener("wheel", e => { e.preventDefault(); const [mx, my] = mouseAt(e); zoomAt(mx, my, Math.pow(1.0015, -e.deltaY)); }, { passive: false });
  const $ = id => document.getElementById(id);
  $("mapClose").onclick = closeMap;
  $("mapIn").onclick = () => zoomAt(cv.width / 2, cv.height / 2, 1.6);
  $("mapOut").onclick = () => zoomAt(cv.width / 2, cv.height / 2, 1 / 1.6);
  $("mapCentre").onclick = () => { const S = ui.getS(); ui.view.cx = S.nav.pos[0]; ui.view.cy = S.nav.pos[1]; };
  $("mapPlot").onclick = () => { ui.plotting = !ui.plotting; planTools(); };
  $("mapClear").onclick = () => { ui.getS().nav.plan = []; planTools(); };
  $("mapFly").onclick = () => { ui.plotting = false; ui.onFlyPlan(); planTools(); };
  document.getElementById("mapInfo").addEventListener("click", e => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a === "course") ui.onCourse(b.dataset.key);
    if (a === "heading") ui.onHeading(ui.at);
    if (a === "orbit") ui.onOrbit(b.dataset.planet);
    if (a === "away") ui.onAway(b.dataset.planet);
    if (a === "planet") { ui.planet = +b.dataset.i; renderInfo(); focusPlanet(); }
    if (a === "back") { ui.planet = null; renderInfo(); }
    if (a === "zoom") focusPlanet();
    setTimeout(renderInfo, 60);
  });
}
function zoomAt(mx, my, f) {
  const v = ui.view, cv = cvEl(), min = 14;
  const wx = v.cx + (mx - cv.width / 2) / v.cs, wy = v.cy + (my - cv.height / 2) / v.cs;
  v.cs = Math.max(min, Math.min(2400, v.cs * f));
  v.cx = wx - (mx - cv.width / 2) / v.cs; v.cy = wy - (my - cv.height / 2) / v.cs;
  keepSpan();
}
// zoom the map right in on the selected planet (that's when its picture gets made)
function focusPlanet() {
  const S = ui.getS(); if (ui.planet == null) return;
  const [x, y] = ui.selected.split(",").map(Number), st = starAt(S.seed, x, y), sys = S.nav.systems[ui.selected]; if (!st || !sys) return;
  const sp = planetSpots(st, sys)[ui.planet]; if (!sp) return;
  ui.view.cx = sp.x; ui.view.cy = sp.y; ui.view.cs = Math.max(ui.view.cs, sp.p.type === "gas" ? 900 : 1500); keepSpan();
}
function planTools() {
  const S = ui.getS(), n = S.nav.plan?.length || 0, $ = id => document.getElementById(id);
  $("mapPlot").classList.toggle("on", ui.plotting); $("mapPlot").textContent = ui.plotting ? "✏️ Plotting… (click to stop)" : "✏️ Plot course";
  $("mapFly").classList.toggle("hidden", !n); $("mapClear").classList.toggle("hidden", !n);
  if (n) $("mapFly").textContent = `▶ Fly plotted course (${n} point${n > 1 ? "s" : ""})`;
  cvEl().classList.toggle("plotting", ui.plotting);
  $("mapHint").textContent = ui.plotting ? "Left click: add a waypoint · right click: delete one · drag to move" : "Scroll to zoom · drag to move · click a star, planet or ship";
}
export const mapOpen = () => !document.getElementById("mapPanel").classList.contains("hidden");
export function openMap() {
  const S = ui.getS(); document.exitPointerLock();
  document.getElementById("mapPanel").classList.remove("hidden");
  const cv = cvEl(), r = cv.getBoundingClientRect(); cv.width = Math.round(r.width) || 800; cv.height = Math.round(r.height) || 600;
  ui.view = { cx: S.nav.pos[0], cy: S.nav.pos[1], cs: cv.width / (S.nav.span || DEFAULT_SPAN) };

  ui.selected = S.nav.at || null; ui.selKind = S.nav.at ? "star" : null; ui.planet = S.nav.at ? S.nav.orbit : null;
  planTools(); renderInfo();
}
export function closeMap() { document.getElementById("mapPanel").classList.add("hidden"); tip(null); ui.plotting = false; }
export function tickMap(t) {
  if (!ui || !mapOpen()) return;
  const cv = cvEl(), r = cv.getBoundingClientRect();
  if (cv.width !== Math.round(r.width) || cv.height !== Math.round(r.height)) { cv.width = Math.round(r.width); cv.height = Math.round(r.height); }
  ui.geo = drawMap(cv, ui.getS(), { hover: ui.hover, selected: ui.selPlanetId || ui.selected, t, view: ui.view, plotting: ui.plotting });
}
export const refreshMapInfo = () => { if (ui && mapOpen()) renderInfo(); };

function tip(h, e) {
  const el = document.getElementById("mapTip"), html = h && tipHTML(ui.getS(), h);
  if (!html) { el.classList.add("hidden"); return; }
  el.innerHTML = html; el.classList.remove("hidden");
  el.style.left = Math.min(innerWidth - 280, e.clientX + 14) + "px"; el.style.top = (e.clientY + 14) + "px";
}

function renderInfo() {
  const S = ui.getS(), nav = S.nav, el = document.getElementById("mapInfo");
  const here = nav.course ? `At warp → ${esc(nav.course.name)} (${fmtT(courseSeconds(nav, nav.course))})` : nav.at ? `In the ${esc(nav.systems[nav.at]?.name || "unexplored")} system` : "Deep space";
  let html = `<div class=dim>${here} · ${Object.keys(nav.visited).length} systems visited · galaxy seed <b title="Start a new game with ?galaxy=${S.seed} in the address to fly this same galaxy">${S.seed}</b></div>`;
  if (S.goal) html += `<div class=dim>🔁 Standing order: ${esc(S.goal.text)}</div>`;
  const headBtn = ui.at ? `<button data-act=heading>➤ Keep flying this way</button>` : "";
  if (!ui.selected) { el.innerHTML = html + "<p>Click a star, planet or ship. Scroll to zoom in - surveyed systems show their planets, and planets you zoom right into get a picture. Unexplored space is fogged until your sensors reach it.</p><p class=dim>✏️ Plot course: click points to fly through, right click to delete one.</p>"; return; }
  if (ui.selKind === "fog") { el.innerHTML = html + `<h3>Uncharted sector ${esc(ui.selected)}</h3><p class=dim>No sensor data.</p><button data-act=course data-key="${ui.selected}">Set course</button> ${headBtn}`; return; }
  if (ui.selKind === "empty") { el.innerHTML = html + `<h3>Sector ${esc(ui.selected)}</h3><p class=dim>Empty space.</p><button data-act=course data-key="${ui.selected}">Set course</button> ${headBtn}`; return; }
  if (ui.selKind === "contact") {
    const c = nav.contacts.find(c => c.id === ui.selected); if (!c) { ui.selected = null; return renderInfo(); }
    el.innerHTML = html + `<h3>🛸 ${esc(c.name || "Unidentified ship")}</h3><p>${c.name ? esc(c.look) : "Too far to identify. Close in to see who they are."}</p><button data-act=course data-key="${c.id}">Intercept (${fmtT(etaSeconds(nav, c.pos))})</button>`; return;
  }
  const [x, y] = ui.selected.split(",").map(Number), st = starAt(S.seed, x, y), sys = nav.systems[ui.selected];
  if (!st) { el.innerHTML = html; return; }
  const isHere = nav.at === st.key && !nav.course;
  html += `<h3>${esc(sys?.name || "Unsurveyed star")}</h3><div class=dim>${esc(sys?.star_desc || st.name)} · sector ${st.key}</div>`;
  if (!sys) {
    html += `<p>${nav.visited[st.key] ? "Survey in progress…" : `Long-range sensors: a ${esc(st.name)}. Go there to survey it.`}</p>`;
    if (!isHere) html += `<button data-act=course data-key="${st.key}">Set course (${fmtT(etaSeconds(nav, st.pos))})</button>`;
    el.innerHTML = html; return;
  }
  const btns = p => isHere ? `<button data-act=orbit data-planet="${esc(p.name)}">${nav.orbit === p.i ? "✔ In orbit" : "🪐 Enter orbit"}</button> <button data-act=away data-planet="${esc(p.name)}">${p.away?.length ? "👥 Team on the surface" : "🚀 Send away team"}</button>` : `<button data-act=course data-key="${st.key}">Set course (${fmtT(etaSeconds(nav, st.pos))})</button>`;
  if (ui.planet != null && sys.planets[ui.planet]) {
    const p = sys.planets[ui.planet];
    html += `<button data-act=back>← ${esc(sys.name)}</button><h3>🪐 ${esc(p.name)}</h3><div>${btns(p)} <button data-act=zoom>🔍 Zoom in</button></div><div class=pimg id=pimg>${picUrl(sys, p) ? `<img src="${picUrl(sys, p)}">` : "<span class=dim>picture…</span>"}</div>
      <p>${esc(p.desc)}</p><table class=stats><tr><td>Type</td><td>${esc(p.kind)}</td></tr><tr><td>Gravity</td><td>${p.gravity_g} g</td></tr><tr><td>Surface</td><td>${p.surface_temp_c} °C</td></tr><tr><td>Atmosphere</td><td>${esc(p.atmosphere)}</td></tr><tr><td>Water</td><td>${esc(p.water)}</td></tr><tr><td>Moons</td><td>${p.moons}</td></tr><tr><td>Life</td><td>${esc(p.life)}</td></tr>${p.civilization ? `<tr><td>Civilisation</td><td>${esc(p.civilization)}</td></tr>` : ""}<tr><td>Resources</td><td>${esc((p.resources || []).join(", ") || "-")}</td></tr></table>
      ${p.history ? `<p><b>History.</b> ${esc(p.history)}</p>` : ""}
      ${(p.missions || []).length ? `<h4>👥 Away missions</h4>${p.missions.map(m => `<p class=dim>${esc(m)}</p>`).join("")}` : ""}
      ${p.species ? `<h4>👽 The ${esc(p.species)}</h4><div class=pimg id=simg>${pics.get("s" + pk(sys, p)) ? `<img src="${pics.get("s" + pk(sys, p))}">` : "<span class=dim>picture…</span>"}</div><p>${esc(p.species_look)}</p><p>${esc(p.culture)}</p><p><i>${esc(p.attitude)}</i></p>` : ""}`;
    el.innerHTML = html;
    loadPics(sys, p);
    return;
  }
  html += `<p>${esc(sys.summary)}</p><div class=plist>${sys.planets.map(p => `<button data-act=planet data-i=${p.i}>🪐 <b>${esc(p.name)}</b> <span class=dim>${esc(p.kind)}${p.civilization ? " · 👽 inhabited" : p.life !== "none" ? " · 🌱 life" : ""}${nav.orbit === p.i && isHere ? " · in orbit" : ""}${p.away?.length ? " · 👥 team down" : ""}</span></button>`).join("")}</div>`;
  if (!isHere) html += `<button data-act=course data-key="${st.key}">Set course (${fmtT(etaSeconds(nav, st.pos))})</button>`;
  else html += `<p class=dim>Pick a planet to orbit it or send an away team.</p>`;
  el.innerHTML = html;
}

// pictures live here (and in IndexedDB), not in the save file
const pics = new Map(), imgs = new Map(), asked = new Set(), pk = (sys, p) => `${sys.name}:${p.i}`;
const picUrl = (sys, p) => pics.get(pk(sys, p));
function picImg(sys, p) { const u = picUrl(sys, p); if (!u) return null; let im = imgs.get(u); if (!im) { im = new Image(); im.src = u; imgs.set(u, im); } return im.complete && im.naturalWidth ? im : null; }
function wantPic(sys, p) { if (asked.has(pk(sys, p))) return; asked.add(pk(sys, p)); cachedScene(`planet:${sys.name}:${p.i}`, planetPrompt(p), 768, 384).then(u => { if (u) pics.set(pk(sys, p), u); }); }
export function planetPrompt(p) { return `photograph of a single planet seen from orbit, ${p.look || p.kind}, ${p.kind}, one planet only, black space, stars, realistic, highly detailed, NASA photo`; }
async function loadPics(sys, p) {
  const want = [];
  asked.add(pk(sys, p));
  if (!pics.get(pk(sys, p))) want.push(cachedScene(`planet:${sys.name}:${p.i}`, planetPrompt(p), 768, 384).then(u => { if (u) { pics.set(pk(sys, p), u); const el = document.getElementById("pimg"); if (el) el.innerHTML = `<img src="${u}">`; } }));
  if (p.species && !pics.get("s" + pk(sys, p))) want.push(cachedScene(`species:${sys.name}:${p.i}`, `portrait photograph of an alien being, ${p.species_look}, wearing clothing of their culture, realistic, detailed, natural light`, 512, 512).then(u => { if (u) { pics.set("s" + pk(sys, p), u); const el = document.getElementById("simg"); if (el) el.innerHTML = `<img src="${u}">`; } }));
  await Promise.all(want);
}

// One zoom level for every map on the ship: stored as how many sectors fit across, so the big map, the bridge table
// and the viewscreen all show the same area even though their canvases differ in size.
export const DEFAULT_SPAN = 9;
function keepSpan() { const S = ui?.getS(); if (S?.nav && ui.view) S.nav.span = Math.max(0.15, Math.min(150, cvEl().width / ui.view.cs)); }
export const mapSpan = S => S?.nav?.span || DEFAULT_SPAN;
export function zoomShared(S, f) { // the desk buttons: zoom every map at once
  S.nav.span = Math.max(0.15, Math.min(150, mapSpan(S) / f));
  if (ui?.view && mapOpen()) ui.view.cs = cvEl().width / S.nav.span;
}
