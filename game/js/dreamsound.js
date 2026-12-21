// AI RPG's sound pack: effects and background loops made on the fly (nothing to download). Each turn the story AI picks
// which effects play and what the background and music should be, from the names below.
// Music: your own tracks in game/music/dream/<mood>*.mp3|ogg|wav play if there are any, otherwise a generated score.
import { audio, music, stopMusic, duckMusic } from "./sound.js";

let out = null, duck = null, ambBus = null, NOISE = null, talking = false;
const DUCK = 0.4; // how loud everything else is while the narrator talks
function bus() {
  const c = audio();
  if (!out) {
    out = c.createGain(); out.gain.value = Number(localStorage.getItem("dream_sfx_volume") ?? 0.7);
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 10; duck = c.createGain(); duck.gain.value = talking ? DUCK : 1; out.connect(duck).connect(lim).connect(c.destination);
    ambBus = c.createGain(); ambBus.gain.value = 0.8; ambBus.connect(out);
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NOISE = b;
  }
  return c;
}
export function duckForVoice(on) { talking = on; duckMusic(on ? DUCK : 1); if (duck) duck.gain.setTargetAtTime(on ? DUCK : 1, bus().currentTime, on ? 0.12 : 0.5); }
export const duckLevel = () => duck ? duck.gain.value : 1;
export function setSfxVolume(v) { bus(); out.gain.value = v; localStorage.setItem("dream_sfx_volume", v); }
const R = (a, b) => a + Math.random() * (b - a);
function noise(dur, { type = "lowpass", f0 = 1000, f1 = f0, q = 1, vol = 0.3, attack = 0.005, delay = 0, to = out } = {}) {
  const c = bus(), t = c.currentTime + delay, s = c.createBufferSource(); s.buffer = NOISE; s.loop = true; s.playbackRate.value = R(0.9, 1.1);
  const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(to); s.start(t); s.stop(t + dur + 0.05);
}
function tone(dur, { type = "sine", f0 = 440, f1 = f0, vol = 0.15, delay = 0, attack = 0.01, to = out } = {}) {
  const c = bus(), t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(to); o.start(t); o.stop(t + dur + 0.05);
}
const step = d => { noise(0.09, { type: "lowpass", f0: 900, f1: 200, vol: 0.22, delay: d }); noise(0.05, { type: "bandpass", f0: 2500, q: 2, vol: 0.05, delay: d }); };
const creak = (d = 0, len = 0.9) => { for (let i = 0; i < 3; i++) tone(len / 3, { type: "sawtooth", f0: R(140, 220), f1: R(100, 260), vol: 0.05, delay: d + i * len / 3.2 }); noise(len, { type: "bandpass", f0: 700, f1: 400, q: 8, vol: 0.05, delay: d }); };
const clink = d => { const f = R(2500, 4200); tone(0.25, { type: "sine", f0: f, vol: 0.06, delay: d }); tone(0.18, { type: "sine", f0: f * 1.48, vol: 0.03, delay: d }); };

// the effects the story AI can choose from
export const EFFECTS = {
  footsteps: () => { for (let i = 0; i < 5; i++) step(i * 0.42 + R(0, 0.05)); },
  running: () => { for (let i = 0; i < 8; i++) step(i * 0.22); },
  door_open: () => { creak(0, 1.1); noise(0.15, { f0: 400, vol: 0.12, delay: 1.0 }); },
  door_close: () => { creak(0, 0.4); tone(0.3, { f0: 110, f1: 60, vol: 0.35, delay: 0.38 }); noise(0.2, { f0: 600, f1: 100, vol: 0.25, delay: 0.38 }); },
  knock: () => { for (let i = 0; i < 3; i++) { tone(0.1, { type: "triangle", f0: 220, f1: 140, vol: 0.3, delay: i * 0.28 }); noise(0.06, { f0: 1200, vol: 0.15, delay: i * 0.28 }); } },
  lock_click: () => { noise(0.04, { type: "highpass", f0: 3000, vol: 0.2 }); noise(0.05, { type: "bandpass", f0: 1800, q: 4, vol: 0.2, delay: 0.12 }); },
  chest_open: () => { lockClick(); creak(0.2, 1.2); },
  coins: () => { for (let i = 0; i < 7; i++) clink(i * R(0.05, 0.11)); },
  pick_up: () => { noise(0.12, { type: "bandpass", f0: 1200, f1: 2400, q: 1, vol: 0.12 }); tone(0.08, { type: "triangle", f0: 660, f1: 990, vol: 0.05, delay: 0.08 }); },
  drop: () => { tone(0.2, { f0: 160, f1: 70, vol: 0.3 }); noise(0.12, { f0: 800, f1: 200, vol: 0.2 }); },
  eat: () => { for (let i = 0; i < 4; i++) noise(0.07, { type: "bandpass", f0: R(1500, 3000), q: 2, vol: 0.25, delay: i * 0.25 }); },
  drink: () => { for (let i = 0; i < 3; i++) tone(0.12, { f0: 320, f1: 150, vol: 0.18, delay: i * 0.4 }); },
  pour: () => noise(1.4, { type: "bandpass", f0: 1800, f1: 900, q: 3, vol: 0.12, attack: 0.1 }),
  sword_draw: () => { noise(0.6, { type: "highpass", f0: 3000, f1: 6000, vol: 0.12, attack: 0.05 }); tone(0.9, { type: "sine", f0: 2900, vol: 0.04, delay: 0.5 }); },
  sword_clash: () => { for (let i = 0; i < 2; i++) { noise(0.25, { type: "highpass", f0: 4000, vol: 0.3, delay: i * 0.35 }); tone(0.7, { type: "triangle", f0: R(1800, 2600), vol: 0.08, delay: i * 0.35 }); tone(0.6, { type: "sine", f0: R(3200, 4200), vol: 0.05, delay: i * 0.35 }); } },
  punch: () => { tone(0.15, { f0: 140, f1: 50, vol: 0.45 }); noise(0.1, { f0: 1500, f1: 300, vol: 0.3 }); },
  hurt: () => { tone(0.4, { type: "sawtooth", f0: 260, f1: 160, vol: 0.08 }); noise(0.2, { type: "bandpass", f0: 500, q: 3, vol: 0.2 }); },
  arrow: () => { noise(0.35, { type: "bandpass", f0: 1500, f1: 4000, q: 3, vol: 0.2, attack: 0.02 }); tone(0.08, { f0: 200, f1: 90, vol: 0.3, delay: 0.35 }); },
  fall: () => { noise(0.5, { type: "bandpass", f0: 600, f1: 2000, q: 1, vol: 0.12 }); tone(0.35, { f0: 100, f1: 40, vol: 0.5, delay: 0.5 }); noise(0.3, { f0: 700, f1: 100, vol: 0.35, delay: 0.5 }); },
  splash: () => { noise(0.9, { type: "lowpass", f0: 3000, f1: 300, vol: 0.4, attack: 0.01 }); noise(0.3, { type: "highpass", f0: 2000, vol: 0.15 }); },
  fire_whoosh: () => { noise(1.2, { type: "lowpass", f0: 300, f1: 2500, vol: 0.3, attack: 0.3 }); for (let i = 0; i < 6; i++) noise(0.03, { type: "highpass", f0: 3000, vol: 0.15, delay: R(0.2, 1.2) }); },
  magic: () => { for (let i = 0; i < 8; i++) tone(0.6, { type: "sine", f0: 600 * Math.pow(1.19, i), vol: 0.035, delay: i * 0.07 }); noise(1.2, { type: "highpass", f0: 5000, vol: 0.04, attack: 0.3 }); },
  bell: () => { for (const [m, v] of [[1, 0.12], [2.4, 0.05], [3.9, 0.03]]) tone(3, { f0: 330 * m, vol: v, attack: 0.005 }); },
  thunder: () => { noise(0.2, { type: "lowpass", f0: 5000, f1: 800, vol: 0.4 }); noise(3.5, { type: "lowpass", f0: 400, f1: 60, vol: 0.5, attack: 0.15, delay: 0.1 }); },
  crowd_cheer: () => { for (let i = 0; i < 10; i++) noise(R(0.8, 1.6), { type: "bandpass", f0: R(500, 1500), q: 4, vol: 0.06, attack: 0.15, delay: R(0, 0.3) }); },
  gasp: () => noise(0.5, { type: "bandpass", f0: 1200, f1: 800, q: 2, vol: 0.12, attack: 0.05 }),
  horse: () => { for (let i = 0; i < 8; i++) { tone(0.08, { type: "triangle", f0: 300, f1: 180, vol: 0.2, delay: i * 0.2 + (i % 2) * 0.06 }); } tone(0.8, { type: "sawtooth", f0: 700, f1: 400, vol: 0.04, delay: 1.7 }); },
  dog_bark: () => { for (let i = 0; i < 2; i++) { tone(0.14, { type: "sawtooth", f0: 520, f1: 300, vol: 0.12, delay: i * 0.3 }); noise(0.12, { type: "bandpass", f0: 900, q: 2, vol: 0.12, delay: i * 0.3 }); } },
  growl: () => { tone(1.4, { type: "sawtooth", f0: 70, f1: 55, vol: 0.15, attack: 0.3 }); noise(1.4, { type: "lowpass", f0: 300, vol: 0.15, attack: 0.3 }); },
  roar: () => { tone(1.6, { type: "sawtooth", f0: 160, f1: 70, vol: 0.2, attack: 0.1 }); noise(1.6, { type: "bandpass", f0: 600, f1: 250, q: 1, vol: 0.35, attack: 0.1 }); },
  birdsong: () => { const b = R(2500, 3800); for (let i = 0; i < 5; i++) tone(0.09, { f0: b * R(0.9, 1.2), f1: b * R(0.8, 1.4), vol: 0.03, delay: i * 0.13 }); },
  page_turn: () => noise(0.35, { type: "highpass", f0: 1800, f1: 4000, vol: 0.12, attack: 0.08 }),
  hammer: () => { for (let i = 0; i < 3; i++) { tone(0.5, { type: "triangle", f0: 1400, vol: 0.1, delay: i * 0.5 }); noise(0.06, { type: "highpass", f0: 2500, vol: 0.3, delay: i * 0.5 }); } },
  glass_break: () => { noise(0.5, { type: "highpass", f0: 3500, vol: 0.3 }); for (let i = 0; i < 8; i++) clink(R(0.05, 0.6)); },
  wood_break: () => { for (let i = 0; i < 4; i++) noise(0.1, { type: "bandpass", f0: R(500, 1500), q: 2, vol: 0.35, delay: i * 0.05 }); tone(0.3, { f0: 120, f1: 60, vol: 0.3 }); },
  rumble: () => noise(3, { type: "lowpass", f0: 120, f1: 50, vol: 0.45, attack: 0.6 }),
  wind_gust: () => noise(2.5, { type: "bandpass", f0: 400, f1: 1200, q: 0.8, vol: 0.15, attack: 0.8 }),
  heartbeat: () => { for (let i = 0; i < 4; i++) { tone(0.12, { f0: 60, f1: 45, vol: 0.4, delay: i * 0.8 }); tone(0.1, { f0: 55, f1: 40, vol: 0.3, delay: i * 0.8 + 0.22 }); } },
  success: () => { [523, 659, 784].forEach((f, i) => tone(0.5, { type: "triangle", f0: f, vol: 0.07, delay: i * 0.09 })); },
  failure: () => { [392, 330, 262].forEach((f, i) => tone(0.45, { type: "triangle", f0: f, vol: 0.07, delay: i * 0.14 })); },
  level_up: () => { [523, 659, 784, 1047].forEach((f, i) => tone(0.7, { type: "triangle", f0: f, vol: 0.08, delay: i * 0.12 })); EFFECTS.magic(); },
};
function lockClick() { EFFECTS.lock_click(); }
export const EFFECT_NAMES = Object.keys(EFFECTS);

// background loops
let amb = null;
export const BACKGROUNDS = ["none", "market", "tavern", "town_street", "forest", "field", "cave", "dungeon", "rain", "storm", "campfire", "night", "sea", "wind", "temple", "castle_hall"];
function synthBackground(kind) {
  if (amb?.kind === kind) return;
  const old = amb; amb = null;
  if (old) { old.g.gain.setTargetAtTime(0, bus().currentTime, 0.8); setTimeout(() => old.stop(), 3000); }
  if (!kind || kind === "none" || !BACKGROUNDS.includes(kind)) return;
  const c = bus(), g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, 1.5); g.connect(ambBus);
  const nodes = [], timers = [];
  let alive = true;
  const bed = (type, f, vol, q = 1) => { const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true; s.playbackRate.value = R(0.8, 1.2); const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gg = c.createGain(); gg.gain.value = vol; s.connect(fl).connect(gg).connect(g); s.start(); nodes.push(s); return { fl, gg }; };
  const every = (a, b, fn) => { const go = () => { if (!alive) return; try { fn(); } catch {} timers.push(setTimeout(go, R(a, b) * 1000)); }; timers.push(setTimeout(go, R(a, b) * 500)); };
  const murmur = vol => { const v = bed("bandpass", 700, vol, 1.5); const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.3; lg.gain.value = vol * 0.5; lfo.connect(lg).connect(v.gg.gain); lfo.start(); nodes.push(lfo);
    every(0.6, 2.5, () => noise(R(0.2, 0.6), { type: "bandpass", f0: R(400, 1600), q: 6, vol: vol * 3, attack: 0.05, to: g })); };
  const crackle = vol => { bed("lowpass", 300, vol * 0.5); every(0.05, 0.4, () => noise(0.02, { type: "highpass", f0: R(2000, 5000), vol: vol * R(1, 4), to: g })); };
  const drips = vol => every(0.8, 3.5, () => { const f = R(900, 1800); tone(0.12, { f0: f, f1: f * 1.6, vol, to: g }); });
  const birds = vol => every(1.5, 5, () => { const b = R(2200, 4000), n = 2 + Math.floor(R(0, 4)); for (let i = 0; i < n; i++) tone(R(0.06, 0.13), { f0: b * R(1, 1.3), f1: b * R(0.8, 1.3), vol, delay: i * 0.11, to: g }); });
  const wind = vol => { const w = bed("bandpass", 500, vol, 0.7); every(3, 8, () => { const t = c.currentTime; w.gg.gain.setTargetAtTime(vol * R(1.5, 3), t, 1); w.gg.gain.setTargetAtTime(vol, t + 2.5, 1.5); w.fl.frequency.setTargetAtTime(R(350, 900), t, 1); }); };
  const crickets = vol => { const s = bed("bandpass", 4500, vol, 12); const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 18; lg.gain.value = vol; lfo.connect(lg).connect(s.gg.gain); lfo.start(); nodes.push(lfo); };
  const rain = vol => { bed("highpass", 1500, vol); bed("lowpass", 600, vol * 0.6); };
  if (kind === "market") { murmur(0.025); every(3, 8, () => clinkTo(g)); every(6, 14, () => noise(0.4, { type: "bandpass", f0: R(800, 1200), q: 3, vol: 0.06, to: g })); }
  if (kind === "tavern") { murmur(0.03); crackle(0.02); every(2, 6, () => clinkTo(g)); }
  if (kind === "town_street") { murmur(0.012); wind(0.006); every(4, 10, () => { for (let i = 0; i < 4; i++) tone(0.07, { type: "triangle", f0: 280, f1: 170, vol: 0.05, delay: i * 0.25, to: g }); }); }
  if (kind === "forest") { wind(0.01); birds(0.02); }
  if (kind === "field") { wind(0.012); birds(0.012); crickets(0.004); }
  if (kind === "cave") { bed("lowpass", 120, 0.06); drips(0.03); }
  if (kind === "dungeon") { bed("lowpass", 90, 0.07); drips(0.025); every(8, 20, () => creak(0, 1.5)); }
  if (kind === "rain") rain(0.03);
  if (kind === "storm") { rain(0.05); wind(0.02); every(12, 30, () => EFFECTS.thunder()); }
  if (kind === "campfire") { crackle(0.03); crickets(0.006); }
  if (kind === "night") { crickets(0.01); wind(0.004); every(10, 25, () => tone(0.6, { type: "sine", f0: 420, f1: 380, vol: 0.02, to: g })); }
  if (kind === "sea") { const s = bed("lowpass", 500, 0.06); const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.1; lg.gain.value = 350; lfo.connect(lg).connect(s.fl.frequency); lfo.start(); nodes.push(lfo); }
  if (kind === "wind") wind(0.02);
  if (kind === "temple") { bed("lowpass", 200, 0.02); every(10, 22, () => EFFECTS.bell()); }
  if (kind === "castle_hall") { bed("lowpass", 150, 0.03); murmur(0.008); every(6, 15, () => step(0)); }
  amb = { kind, g, stop: () => { alive = false; timers.forEach(clearTimeout); nodes.forEach(n => { try { n.stop(); } catch {} }); g.disconnect(); } };
}
function clinkTo(g) { const f = R(2500, 4200); tone(0.25, { f0: f, vol: 0.03, to: g }); tone(0.2, { f0: f * 1.5, vol: 0.015, to: g }); }


// ---------------------------------------------------------------- the sound AI (sa3.cpp through the launcher at /sound/)
// The story AI describes each sound in words; the sound AI makes it once, and it is kept (IndexedDB) for next time.
// Until a sound is ready, or if the sound AI is off or fails, the built-in sounds above play instead.
let AI = { sfx: "", music: "" };
export function configureAI(c) { AI = { sfx: c.sfx || "", music: c.music || "" }; if (!AI.music && aiMusic) { stopAiMusic(); if (musicOn) music("dream", lastMood); } }
const mem = new Map(); // key -> decoded AudioBuffer
let dbp = null;
const db = () => dbp ||= new Promise((res, rej) => { const r = indexedDB.open("airpg-sounds", 1); r.onupgradeneeded = () => r.result.createObjectStore("snd"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const dbGet = async k => { const d = await db(); return new Promise(res => { const q = d.transaction("snd").objectStore("snd").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); };
const dbPut = async (k, v) => { const d = await db(); return new Promise(res => { const t = d.transaction("snd", "readwrite"); t.objectStore("snd").put(v, k); t.oncomplete = res; t.onerror = res; }); };
export async function clearSoundCache() { mem.clear(); const d = await db(); d.transaction("snd", "readwrite").objectStore("snd").clear(); }
const clean = s => String(s || "").replace(/\s+/g, " ").trim().slice(0, 160);

// one job at a time: effects first, then the background, then music
const queue = []; let busy = false, current = "", idleTimer = null;
function enqueue(job) {
  return new Promise((res, rej) => { queue.push({ ...job, res, rej }); queue.sort((a, b) => a.pri - b.pri); pump(); });
}
async function pump() {
  if (busy || !queue.length) return;
  busy = true; clearTimeout(idleTimer);
  const j = queue.shift();
  try { j.res(await makeSound(j)); } catch (e) { j.rej(e); }
  busy = false;
  if (queue.length) pump();
  else idleTimer = setTimeout(() => { fetch("/sound/unload", { method: "POST" }).catch(() => {}); current = ""; }, 6000); // free the graphics card for the story AI
}
async function makeSound({ key, model, prompt, seconds, loop }) {
  const hit = await dbGet(key); if (hit) return hit;
  if (current !== model) { const r = await fetch("/sound/models/select", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variant: model, encoding: "f16" }) }); if (!r.ok) throw new Error(`sound AI: can't use ${model}`); current = model; }
  const body = { prompt, duration: seconds, steps: 8, seed: hashSeed(key), ...(loop ? { bpm: loop.bpm, bars: loop.bars } : {}) };
  const g = await (await fetch(loop ? "/sound/generate/loop" : "/sound/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
  if (!g.session_id) throw new Error(g.error || "sound AI didn't start");
  for (let i = 0; i < 400; i++) {
    await new Promise(r => setTimeout(r, 300));
    const s = await (await fetch(`/sound/poll_status/${g.session_id}`)).json();
    if (s.status === "failed") throw new Error(s.error || "sound AI failed");
    if (s.status === "completed") {
      const a = s.audio_data ? s : await (await fetch(`/sound/poll_status/${g.session_id}?consume=1`)).json();
      const bin = Uint8Array.from(atob(a.audio_data), c => c.charCodeAt(0)).buffer;
      await dbPut(key, bin); return bin;
    }
  }
  throw new Error("sound AI took too long");
}
const hashSeed = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483647; };
async function aiBuffer(job) {
  if (mem.has(job.key)) return mem.get(job.key);
  const bin = await enqueue(job);
  const buf = await bus().decodeAudioData(bin.slice(0));
  mem.set(job.key, buf); return buf;
}
function playBuffer(buf, { vol = 0.9, to = out } = {}) { const c = bus(), s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g).connect(to); s.start(); return s; }
// a seamless loop: the end is faded into the start
function loopable(buf, xf = 1.2) {
  const c = bus(), n = Math.floor(Math.min(xf, buf.duration / 4) * buf.sampleRate), len = buf.length - n;
  const out = c.createBuffer(buf.numberOfChannels, len, buf.sampleRate);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const a = buf.getChannelData(ch), o = out.getChannelData(ch); o.set(a.subarray(0, len));
    for (let i = 0; i < n; i++) { const t = i / n; o[i] = a[i] * Math.sin(t * Math.PI / 2) + a[len + i] * Math.cos(t * Math.PI / 2); }
  }
  return out;
}

// effects: [{ name, describe }] (or plain names)
export function playEffects(list = []) {
  let d = 0;
  for (const e of list.slice(0, 3)) {
    const name = typeof e === "string" ? e : e?.name, describe = typeof e === "string" ? "" : clean(e?.describe);
    const synth = () => { const fx = EFFECTS[name]; if (fx) try { fx(); } catch {} };
    const at = d; d += 450;
    if (!AI.sfx || !describe) { setTimeout(synth, at); continue; }
    const asked = performance.now();
    aiBuffer({ pri: 0, key: `${AI.sfx}|fx|${describe.toLowerCase()}`, model: AI.sfx, prompt: describe, seconds: 3 })
      .then(buf => { if (performance.now() - asked < 15000) setTimeout(() => playBuffer(buf), Math.max(0, at - (performance.now() - asked))); else synth(); })
      .catch(err => { console.warn("sound AI:", err.message); synth(); });
  }
}

// the background sound of where you are
let bgWant = "";
export function background(kind, describe = "") {
  describe = clean(describe);
  const key = AI.sfx && describe && kind !== "none" ? `${AI.sfx}|bg|${kind}|${describe.toLowerCase()}` : "";
  const want = key || kind; if (bgWant === want) return; bgWant = want;
  if (!key) return synthBackground(kind);
  if (!mem.has(key)) synthBackground(kind); // the built-in one plays while the AI makes the real one
  aiBuffer({ pri: 1, key, model: AI.sfx, prompt: `continuous ambient background sound, no music: ${describe}`, seconds: 12 })
    .then(buf => { if (bgWant !== key) return; startLoop(loopable(buf), key); })
    .catch(err => console.warn("sound AI:", err.message));
}
function startLoop(buf, kind) {
  const old = amb, c = bus();
  if (old) { old.g.gain.setTargetAtTime(0, c.currentTime, 0.8); setTimeout(() => old.stop(), 3000); }
  const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.55, c.currentTime, 1.5); g.connect(ambBus);
  const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(g); s.start();
  amb = { kind, g, stop: () => { try { s.stop(); } catch {} g.disconnect(); } };
}

// music: built-in score or your own tracks, or the music AI's loops (one per mood and kind of place)
export const MOODS = ["calm", "hope", "sad", "tense", "danger"];
const BPM = { calm: 76, hope: 96, sad: 68, tense: 104, danger: 132 };
let musicOn = localStorage.getItem("dream_music") !== "off", lastMood = "calm", lastMusic = { mood: "calm" }, aiMusic = null, musicKey = "";
let musGain = null;
const musicBus = () => { const c = bus(); if (!musGain) { musGain = c.createGain(); musGain.gain.value = 0.35; musGain.connect(out); } return musGain; };
function stopAiMusic() { if (!aiMusic) return; const m = aiMusic; aiMusic = null; musicKey = ""; m.g.gain.setTargetAtTime(0, bus().currentTime, 1.2); setTimeout(() => { try { m.s.stop(); } catch {} m.g.disconnect(); }, 5000); }
export function setMood(mood, describe = "", place = "") {
  lastMood = MOODS.includes(mood) ? mood : lastMood; lastMusic = { mood: lastMood, describe: clean(describe), place };
  if (!musicOn) return;
  if (!AI.music) { music("dream", lastMood); return; }
  const key = `${AI.music}|music|${lastMood}|${place || "any"}`;
  if (musicKey === key) return; musicKey = key;
  if (!aiMusic && !mem.has(key)) music("dream", lastMood); // built-in score until the AI's is ready
  const prompt = `${lastMood} ${lastMusic.describe || "adventure game background music"}, instrumental, loopable, ${BPM[lastMood]} BPM`;
  aiBuffer({ pri: 2, key, model: AI.music, prompt, seconds: Math.round(8 * 4 * 60 / BPM[lastMood]), loop: { bpm: BPM[lastMood], bars: 8 } })
    .then(buf => {
      if (musicKey !== key || !musicOn) return;
      stopMusic(); const old = aiMusic, c = bus();
      const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, 2); g.connect(musicBus());
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(g); s.start();
      aiMusic = { s, g };
      if (old) { old.g.gain.setTargetAtTime(0, c.currentTime, 1.5); setTimeout(() => { try { old.s.stop(); } catch {} old.g.disconnect(); }, 6000); }
    })
    .catch(err => { console.warn("music AI:", err.message); musicKey = ""; music("dream", lastMood); });
}
export function musicEnabled() { return musicOn; }
export function toggleMusic() {
  musicOn = !musicOn; localStorage.setItem("dream_music", musicOn ? "on" : "off");
  if (musicOn) setMood(lastMusic.mood, lastMusic.describe, lastMusic.place); else { stopMusic(); stopAiMusic(); }
  return musicOn;
}
