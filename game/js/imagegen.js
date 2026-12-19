// Local image generation (stable-diffusion.cpp via the launcher's /sd/ proxy), shared by every scenario.
// - iconFor(name, desc): a cut-out, emoji-sized picture of an item (cached forever in IndexedDB, same seed per name)
// - sceneImage(prompt, w, h): a big picture (viewscreen, horizon) - not cached
// Everything returns null when no image server is running, so callers just keep their emoji / drawn placeholders.

let info = null, statusPromise = null, broken = false;
export function imageStatus() {
  statusPromise ||= fetch("/api/status").then(r => r.json()).then(s => (info = s.imagegen ? { steps: 1, cfg: 1, iconSize: 512, sceneW: 768, sceneH: 384, tier: "?", ...(s.image || {}) } : null)).catch(() => null);
  return statusPromise;
}
export const imagesOn = () => !!info && !broken;

// ---------------------------------------------------------------- one request at a time (the GPU is shared with the chat model)
const queue = [];
let running = false;
function enqueue(fn, urgent) {
  return new Promise((resolve, reject) => {
    const job = { fn, resolve, reject };
    urgent ? queue.unshift(job) : queue.push(job);
    pump();
  });
}
// set while the AI is answering; pictures wait and start again afterwards
export const imagePause = { on: false, set(v) { this.on = v; if (!v) pump(); } };
async function pump() {
  if (running || imagePause.on) return; // the AI is answering: don't fight it for the graphics card
  const job = queue.shift(); if (!job) return;
  running = true;
  try { job.resolve(await job.fn()); } catch (e) { job.reject(e); }
  running = false; pump();
}
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483647; };
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

async function txt2img(prompt, negative, w, h, seed) {
  const r = await fetch("/sd/sdapi/v1/txt2img", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, negative_prompt: negative, width: w, height: h, steps: info.steps, cfg_scale: info.cfg, seed, batch_size: 1 }) });
  const d = await r.json();
  if (!d.images?.[0]) throw new Error(d.error || "no image returned");
  const img = await loadImg("data:image/png;base64," + d.images[0]);
  if (isBlank(img)) { broken = true; console.warn("Image model returned a blank/black picture - image generation turned off for this session."); throw new Error("blank image"); }
  return img;
}
function isBlank(img) {
  const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d"); g.drawImage(img, 0, 0, 16, 16);
  const d = g.getImageData(0, 0, 16, 16).data; let sum = 0, min = 255, max = 0;
  for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; sum += v; min = Math.min(min, v); max = Math.max(max, v); }
  return sum / 256 < 4 || max - min < 3;
}

// ---------------------------------------------------------------- icon cache (IndexedDB: survives reloads, holds thousands)
let dbp = null;
function db() {
  dbp ||= new Promise((res, rej) => { const r = indexedDB.open("adrift-images", 1); r.onupgradeneeded = () => r.result.createObjectStore("icons"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return dbp;
}
async function cacheGet(k) { try { const d = await db(); return await new Promise(res => { const q = d.transaction("icons").objectStore("icons").get(k); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); }); } catch { return null; } }
async function cachePut(k, v) { try { const d = await db(); d.transaction("icons", "readwrite").objectStore("icons").put(v, k); } catch {} }

// ---------------------------------------------------------------- cut the plain background away -> transparent, cropped, square icon
function cutout(img, out = 128, square = true) {
  const s = Math.min(img.width, 512), c = document.createElement("canvas"); c.width = c.height = s;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, s, s);
  const id = g.getImageData(0, 0, s, s), d = id.data;
  // background colour = average of the border
  let br = 0, bg = 0, bb = 0, n = 0;
  for (let i = 0; i < s; i++) for (const [x, y] of [[i, 0], [i, s - 1], [0, i], [s - 1, i]]) { const p = (y * s + x) * 4; br += d[p]; bg += d[p + 1]; bb += d[p + 2]; n++; }
  br /= n; bg /= n; bb /= n;
  const diff = p => Math.abs(d[p] - br) + Math.abs(d[p + 1] - bg) + Math.abs(d[p + 2] - bb);
  const TOL = 70, seen = new Uint8Array(s * s), stack = [];
  for (let i = 0; i < s; i++) for (const q of [i, (s - 1) * s + i, i * s, i * s + s - 1]) stack.push(q, -1);
  // sprites: also follow smooth gradients (grey studio backdrops, soft floor shadows) from pixel to pixel
  const near = (p, r) => r >= 0 && !square && Math.abs(d[p] - d[r]) + Math.abs(d[p + 1] - d[r + 1]) + Math.abs(d[p + 2] - d[r + 2]) < 20;
  while (stack.length) {
    const ref = stack.pop(), q = stack.pop(); if (seen[q]) continue;
    const p = q * 4;
    const mx = Math.max(d[p], d[p + 1], d[p + 2]), mn = Math.min(d[p], d[p + 1], d[p + 2]);
    const nearWhite = mn > 232 && mx - mn < 14; // bright off-white floor counts as background
    if (diff(p) > TOL && !nearWhite && !near(p, ref)) continue;
    seen[q] = 1;
    d[p + 3] = 0;
    const x = q % s, y = (q / s) | 0;
    if (x > 0) stack.push(q - 1, p); if (x < s - 1) stack.push(q + 1, p); if (y > 0) stack.push(q - s, p); if (y < s - 1) stack.push(q + s, p);
  }
  // soften the edge: pixels next to removed ones become partly transparent
  let x0 = s, y0 = s, x1 = 0, y1 = 0, kept = 0;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const q = y * s + x, p = q * 4; if (!d[p + 3]) continue;
    const edge = (x && !d[p - 1]) || (x < s - 1 && !d[p + 7]) || (y && !d[p - s * 4 + 3]) || (y < s - 1 && !d[p + s * 4 + 3]);
    if (edge) d[p + 3] = Math.min(255, diff(p) * 2);
    kept++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (kept < s * s * 0.01 || kept > s * s * 0.97) return null; // nothing there, or no background to remove
  // broken into scattered fragments (white-on-white objects, failed generations): keep the emoji instead
  let biggest = 0; { const lab = new Int32Array(s * s); let id = 0; for (let q0 = 0; q0 < s * s; q0++) { if (lab[q0] || !d[q0 * 4 + 3]) continue; id++; let n = 0; const st = [q0]; lab[q0] = id; while (st.length) { const q = st.pop(); n++; const x = q % s; for (const nb of [x > 0 ? q - 1 : -1, x < s - 1 ? q + 1 : -1, q - s, q + s]) if (nb >= 0 && nb < s * s && !lab[nb] && d[nb * 4 + 3]) { lab[nb] = id; st.push(nb); } } biggest = Math.max(biggest, n); } }
  if (biggest < kept * 0.6) return null;
  g.putImageData(id, 0, 0);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, side = Math.max(w, h) * 1.08;
  if (!square) { // keep the object's own shape, cropped tight: a sprite standing on the ground by its bottom edge
    let solid = 0; for (let i = 0; i < s; i++) for (const q of [i, (s - 1) * s + i, i * s, i * s + s - 1]) if (d[q * 4 + 3] > 200) solid++;
    if (solid > s * 4 * 0.08) return null; // background left on the edges: a boxed-in picture looks worse than the plain model
    const k = out / Math.max(w, h), o = document.createElement("canvas"); o.width = Math.max(1, Math.round(w * k)); o.height = Math.max(1, Math.round(h * k));
    o.getContext("2d").drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height); return o.toDataURL("image/png");
  }
  const o = document.createElement("canvas"); o.width = o.height = out;
  o.getContext("2d").drawImage(c, x0, y0, w, h, (out - w / side * out) / 2, (out - h / side * out) / 2, w / side * out, h / side * out);
  return o.toDataURL("image/png");
}

// ---------------------------------------------------------------- public
const pending = new Map();
export async function iconFor(name, desc = "") {
  await imageStatus();
  const key = `${info?.tier || "none"}:${String(name).toLowerCase().trim()}`;
  if (pending.has(key)) return pending.get(key);
  const p = (async () => {
    const hit = await cacheGet(key); if (hit != null) return hit || null; // "" = tried before, no usable icon
    if (!imagesOn()) return null;
    const short = String(desc).split(/[.;]/)[0].slice(0, 120);
    const prompt = `one single ${name}${short ? ", " + short : ""}, only one object, centered, whole object visible, isolated on a pure white background, no shadow, product photo, sharp, realistic`;
    try {
      const img = await enqueue(() => txt2img(prompt, "text, words, hands, people, two, three, many, group, set, multiple objects, cropped, frame, shadow, floor", info.iconSize, info.iconSize, hash(name)), true);
      const url = cutout(img);
      cachePut(key, url || "");
      return url;
    } catch (e) { console.warn("icon failed for", name, e.message); return null; }
  })();
  pending.set(key, p);
  return p;
}
export async function sceneImage(prompt, w, h, seed) {
  await imageStatus();
  if (!imagesOn()) return null;
  try { return await enqueue(() => txt2img(prompt, "text, watermark, logo, frame, blurry", w || info.sceneW, h || info.sceneH, seed ?? hash(prompt)), false); }
  catch (e) { console.warn("scene image failed", e.message); return null; }
}
// A big picture that should look the same every time (a planet, a species): generated once, kept in IndexedDB as a JPEG.
// Returns a data URL, or null when no image server is running.
export async function cachedScene(key, prompt, w, h) {
  await imageStatus();
  const k = `scene:${info?.tier || "none"}:${key}`;
  if (pending.has(k)) return pending.get(k);
  const p = (async () => {
    const hit = await cacheGet(k); if (hit) return hit;
    const img = await sceneImage(prompt, w, h, hash(key)); if (!img) return null;
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").drawImage(img, 0, 0);
    const url = c.toDataURL("image/jpeg", 0.85);
    cachePut(k, url); return url;
  })();
  pending.set(k, p);
  p.then(v => { if (!v) pending.delete(k); });
  return p;
}
// A picture of a big thing in the world (a tree, a boulder pile), cut out and cropped to its own shape, for a billboard.
// key picks the variant (same key = same picture every time). Returns a PNG data URL or null.
export async function spriteImage(key, prompt) {
  await imageStatus();
  const k = `sprite2:${info?.tier || "none"}:${key}`;
  if (pending.has(k)) return pending.get(k);
  const p = (async () => {
    const hit = await cacheGet(k); if (hit != null) return hit || null;
    if (!imagesOn()) return null;
    try {
      const img = await enqueue(() => txt2img(`${prompt}, the whole thing visible from its base to its top, centered, isolated on a pure white background, no ground, no shadow, photo, sharp, realistic`,
        "text, words, people, animals, landscape, horizon, sky, ground, multiple objects, cropped, frame, shadow, border", info.iconSize, info.iconSize, hash(key)), false);
      const url = cutout(img, 384, false);
      cachePut(k, url || ""); return url;
    } catch (e) { console.warn("sprite failed for", key, e.message); return null; }
  })();
  pending.set(k, p);
  return p;
}

// ---------------------------------------------------------------- "regen image?" / "undo image" (discovered items menu)
// Makes a different picture for an item (new seed); the one it replaces is kept so Undo can swap back (Undo again = redo).
const iconKey = name => `${info?.tier || "none"}:${String(name).toLowerCase().trim()}`;
export async function regenIcon(name, desc = "") {
  await imageStatus();
  if (!imagesOn()) throw new Error("the image generator isn't running");
  const key = iconKey(name), prev = await cacheGet(key);
  let n = Number(await cacheGet(key + "#n")) || 0;
  const short = String(desc).split(/[.;]/)[0].slice(0, 120);
  const prompt = `one single ${name}${short ? ", " + short : ""}, only one object, centered, whole object visible, isolated on a pure white background, no shadow, product photo, sharp, realistic`;
  for (let tries = 0; tries < 3; tries++) {
    n++;
    const img = await enqueue(() => txt2img(prompt, "text, words, hands, people, two, three, many, group, set, multiple objects, cropped, frame, shadow, floor", info.iconSize, info.iconSize, (hash(name) + n * 7919) >>> 0), true);
    const url = cutout(img);
    if (!url) continue; // background didn't cut out cleanly: try another seed
    cachePut(key + "#n", n); cachePut(key + "#prev", prev ?? ""); cachePut(key, url); pending.delete(key);
    return url;
  }
  cachePut(key + "#n", n);
  throw new Error("couldn't get a clean picture - try again");
}
export async function undoIcon(name) {
  await imageStatus();
  const key = iconKey(name), prev = await cacheGet(key + "#prev");
  if (prev == null) return undefined;
  const cur = await cacheGet(key);
  cachePut(key, prev); cachePut(key + "#prev", cur ?? ""); pending.delete(key);
  return prev || null; // null = back to the emoji
}
