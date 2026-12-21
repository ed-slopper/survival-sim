// Sound for every scenario, with no downloads:
// - sfx(name): short effects synthesised on the fly (splash, gulp, crunch, zap, thud, squeak, beep)
// - ambience(kind): continuous background ("sea", "ship")
// - music(scenario, mood): plays your own tracks from game/music/<scenario>/<mood>*.mp3|ogg|wav if there are any
//   (e.g. made offline with a local music model), otherwise a generated ambient score that follows the mood.

let ctx = null, master = null, musicGain = null, musicDuck = null;
export function audio() {
  if (!ctx) {
    ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = Number(localStorage.getItem("volume") ?? 0.8);
    const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -10; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = 0.003; limit.release.value = 0.25; // a limiter: nothing can blast
    master.connect(limit).connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = Number(localStorage.getItem("music_volume") ?? 0.35); musicDuck = ctx.createGain(); musicGain.connect(musicDuck).connect(master);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function setVolume(v) { audio(); master.gain.value = v; localStorage.setItem("volume", v); }
export function duckMusic(k) { if (ctx) musicDuck.gain.setTargetAtTime(k, ctx.currentTime, k < 1 ? 0.12 : 0.5); } // quieter for a while (someone is talking); your volume setting stays
export function setMusicVolume(v) { audio(); musicGain.gain.value = v; localStorage.setItem("music_volume", v); }

function noiseBuffer(sec = 2) {
  const c = audio(), b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
let NOISE = null;
function noise(dur, { type = "lowpass", f0 = 1000, f1 = f0, q = 1, vol = 0.3, attack = 0.005 } = {}) {
  const c = audio(); NOISE ||= noiseBuffer(2);
  const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true;
  const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, c.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), c.currentTime + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + attack); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  s.connect(f).connect(g).connect(master); s.start(); s.stop(c.currentTime + dur + 0.05);
}
function tone(dur, { type = "sine", f0 = 440, f1 = f0, vol = 0.15, delay = 0 } = {}) {
  const c = audio(), t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}

const SFX = {
  splash: () => { noise(0.9, { type: "lowpass", f0: 3000, f1: 300, vol: 0.4, attack: 0.01 }); noise(0.3, { type: "highpass", f0: 2000, vol: 0.15 }); },
  gulp: () => { for (let i = 0; i < 3; i++) tone(0.12, { f0: 300, f1: 140, vol: 0.18, delay: i * 0.38 }); },
  crunch: () => { for (let i = 0; i < 4; i++) setTimeout(() => noise(0.07, { type: "bandpass", f0: 1800 + Math.random() * 1500, q: 2, vol: 0.35 }), i * 230 + Math.random() * 60); },
  thud: () => { tone(0.25, { f0: 120, f1: 50, vol: 0.4 }); noise(0.15, { f0: 600, f1: 100, vol: 0.2 }); },
  rip: () => noise(0.5, { type: "bandpass", f0: 1200, f1: 3500, q: 1.5, vol: 0.3, attack: 0.05 }),
  zap: () => tone(0.3, { type: "sawtooth", f0: 1700, f1: 300, vol: 0.12 }),
  zapKill: () => tone(0.35, { type: "sawtooth", f0: 900, f1: 120, vol: 0.14 }),
  squeak: () => tone(0.12, { type: "triangle", f0: 1800 + Math.random() * 900, f1: 2600, vol: 0.08 }),
  beep: () => tone(0.1, { type: "square", f0: 880, vol: 0.05 }),
  comm: () => { tone(0.06, { f0: 1400, vol: 0.06 }); tone(0.06, { f0: 1900, vol: 0.06, delay: 0.08 }); },
  hit: () => { tone(0.8, { type: "sawtooth", f0: 90, f1: 30, vol: 0.4 }); noise(1.2, { f0: 800, f1: 60, vol: 0.5 }); },
  hurt: () => noise(0.2, { type: "bandpass", f0: 500, q: 3, vol: 0.25 }),
  whoosh: () => noise(0.35, { type: "bandpass", f0: 600, f1: 2400, q: 1.2, vol: 0.18, attack: 0.04 }),
  bang: () => { noise(0.5, { type: "lowpass", f0: 5000, f1: 200, vol: 0.6, attack: 0.002 }); tone(0.3, { f0: 140, f1: 40, vol: 0.4 }); },
  thunk: () => { tone(0.12, { type: "triangle", f0: 320, f1: 160, vol: 0.25 }); noise(0.08, { type: "bandpass", f0: 900, q: 2, vol: 0.2 }); },
};
export function sfx(name) { try { SFX[name]?.(); } catch {} }

// ---------------------------------------------------------------- ambience
let amb = null;
export function ambience(kind) {
  const c = audio(); if (amb?.kind === kind) return;
  amb?.stop(); NOISE ||= noiseBuffer(2);
  const nodes = [];
  if (kind === "sea") { // surf: noise through a slowly swelling low-pass
    const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 500;
    const g = c.createGain(); g.gain.value = 0.12;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.11; lg.gain.value = 350; lfo.connect(lg).connect(f.frequency);
    const lfo2 = c.createOscillator(), lg2 = c.createGain(); lfo2.frequency.value = 0.07; lg2.gain.value = 0.06; lfo2.connect(lg2).connect(g.gain);
    s.connect(f).connect(g).connect(master); s.start(); lfo.start(); lfo2.start(); nodes.push(s, lfo, lfo2);
  }
  if (kind === "wind") { // desert: a faint dry hiss with irregular gusts - no slow regular swell (that reads as surf)
    const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true;
    const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1800;
    const f2 = c.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = 5000;
    const g = c.createGain(); g.gain.value = 0.012;
    s.connect(f).connect(f2).connect(g).connect(master); s.start(); nodes.push(s);
    let alive = true;
    const gust = () => { if (!alive) return; const t = c.currentTime, peak = 0.012 + Math.random() * 0.018, len = 1.5 + Math.random() * 3;
      g.gain.setTargetAtTime(peak, t, len * 0.3); g.gain.setTargetAtTime(0.008 + Math.random() * 0.006, t + len, len * 0.5);
      f.frequency.setTargetAtTime(1400 + Math.random() * 900, t, len * 0.4);
      setTimeout(gust, (4 + Math.random() * 14) * 1000); };
    setTimeout(gust, 3000); nodes.push({ stop: () => { alive = false; } });
  }
  if (kind === "island") { // surf that swells and washes up the beach (louder near the water), wind in the palms, birds by day, insects at night
    const mk = (type, f) => { const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true; s.playbackRate.value = 0.9 + Math.random() * 0.2;
      const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; s.connect(fl); s.start(); nodes.push(s); return fl; };
    const surfF = mk("lowpass", 500), surfG = c.createGain(); surfG.gain.value = 0.02; surfF.connect(surfG);
    const shoreG = c.createGain(); shoreG.gain.value = 0.5; surfG.connect(shoreG).connect(master);
    const windF = mk("highpass", 2200), windG = c.createGain(); windG.gain.value = 0.006; windF.connect(windG).connect(master);
    // night insects: a narrow band of noise, softly pulsing (the pulse shapes a separate stage, so it never adds to the volume)
    const bugsF = mk("bandpass", 4600); bugsF.Q.value = 9; const bugsPulse = c.createGain(); bugsPulse.gain.value = 0.5;
    const bugsAm = c.createOscillator(), bugsAmG = c.createGain(); bugsAm.frequency.value = 22; bugsAmG.gain.value = 0.45; bugsAm.connect(bugsAmG).connect(bugsPulse.gain); bugsAm.start(); nodes.push(bugsAm);
    const bugsG = c.createGain(); bugsG.gain.value = 0; bugsF.connect(bugsPulse).connect(bugsG).connect(master);
    let alive = true;
    const wave = () => { if (!alive) return; const t = c.currentTime, big = 0.05 + Math.random() * 0.06;
      surfG.gain.setTargetAtTime(big, t, 0.9); surfF.frequency.setTargetAtTime(1500 + Math.random() * 900, t, 0.8); // the wave breaks
      surfG.gain.setTargetAtTime(0.018, t + 2.2, 1.6); surfF.frequency.setTargetAtTime(420, t + 2.2, 1.8);       // and hisses back down the sand
      setTimeout(wave, (6 + Math.random() * 5) * 1000); };
    const gust = () => { if (!alive) return; const t = c.currentTime, len = 2 + Math.random() * 3;
      windG.gain.setTargetAtTime(0.008 + Math.random() * 0.014, t, len * 0.3); windG.gain.setTargetAtTime(0.004, t + len, len * 0.5);
      setTimeout(gust, (5 + Math.random() * 10) * 1000); };
    const chirp = () => { if (!alive) return;
      if (Math.random() < islandMix.day * 0.8) { const base = 2200 + Math.random() * 1800, nN = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < nN; i++) tone(0.07 + Math.random() * 0.06, { f0: base * (1 + Math.random() * 0.3), f1: base * (0.8 + Math.random() * 0.5), vol: 0.012 + Math.random() * 0.012, delay: i * 0.11 }); }
      if (Math.random() < islandMix.day * islandMix.shore * 0.35) tone(0.55, { type: "triangle", f0: 1500, f1: 820, vol: 0.02, delay: 0.2 }); // a gull
      setTimeout(chirp, (1.5 + Math.random() * 5) * 1000); };
    setTimeout(wave, 500); setTimeout(gust, 2000); setTimeout(chirp, 3000);
    islandMix.apply = () => { const t = c.currentTime; shoreG.gain.setTargetAtTime(0.15 + 0.85 * islandMix.shore, t, 1.5); bugsG.gain.setTargetAtTime(0.05 * (1 - islandMix.day), t, 3); };
    islandMix.apply();
    nodes.push({ stop: () => { alive = false; islandMix.apply = null; } });
  }
  if (kind === "ship") { // engine hum + air handling
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220; const g = c.createGain(); g.gain.value = 0.05;
    for (const f of [55, 55.7, 110.3]) { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(lp); o.start(); nodes.push(o); }
    const s = c.createBufferSource(); s.buffer = NOISE; s.loop = true; const nf = c.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 400; const ng = c.createGain(); ng.gain.value = 0.02;
    s.connect(nf).connect(ng).connect(master); s.start(); nodes.push(s);
    lp.connect(g).connect(master);
  }
  amb = { kind, stop: () => nodes.forEach(n => { try { n.stop(); } catch {} }) };
}

// ---------------------------------------------------------------- music
let mus = null, trackCache = {};
export async function music(scenario, mood) {
  audio();
  if (mus?.key === scenario + mood) return;
  const prev = mus; mus = { key: scenario + mood, stop: () => {} };
  if (prev) fadeOut(prev);
  if (!(scenario in trackCache)) { try { trackCache[scenario] = [].concat((await (await fetch(`/api/music?scenario=${encodeURIComponent(scenario)}`)).json()).files || []); } catch { trackCache[scenario] = []; } }
  const files = trackCache[scenario].filter(f => f.toLowerCase().startsWith(mood));
  if (files.length) playFiles(files.map(f => `/music/${scenario}/${f}`), mus);
  else generative(mood, mus);
}
function fadeOut(m) { if (m.gain) { m.gain.gain.setTargetAtTime(0, ctx.currentTime, 1.2); setTimeout(() => m.stop(), 5000); } else m.stop(); }
function playFiles(urls, m) {
  const el = new Audio(); el.crossOrigin = "anonymous";
  const src = ctx.createMediaElementSource(el), g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, 1.5);
  src.connect(g).connect(musicGain); m.gain = g;
  let i = Math.floor(Math.random() * urls.length);
  const next = () => { el.src = urls[i++ % urls.length]; el.play().catch(() => {}); };
  el.onended = next; next();
  m.stop = () => { el.pause(); el.src = ""; };
}
// A slow generated score: pad chords + sparse notes. Moods: calm, tense, danger, sad, hope
const MOODS = {
  calm: { root: 50, chords: [[0, 7, 16], [5, 12, 21], [-3, 7, 12], [2, 9, 17]], bar: 7, notes: 0.35, wave: "sine" },
  hope: { root: 53, chords: [[0, 7, 16], [7, 14, 23], [9, 16, 24], [5, 12, 21]], bar: 6, notes: 0.5, wave: "triangle" },
  sad: { root: 45, chords: [[0, 7, 15], [-4, 3, 12], [-7, 5, 12], [-2, 5, 14]], bar: 8, notes: 0.25, wave: "sine" },
  tense: { root: 43, chords: [[0, 6, 13], [1, 7, 12], [0, 3, 10], [-1, 6, 11]], bar: 5, notes: 0.45, wave: "triangle" },
  danger: { root: 38, chords: [[0, 1, 7], [0, 6, 12], [-1, 0, 6], [0, 3, 6]], bar: 3, notes: 0.8, wave: "sawtooth" },
};
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function generative(mood, m) {
  const M = MOODS[mood] || MOODS.calm, out = ctx.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(0.5, ctx.currentTime, 2); out.connect(musicGain); m.gain = out;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = M.wave === "sawtooth" ? 900 : 1800; lp.connect(out);
  const delay = ctx.createDelay(); delay.delayTime.value = 0.45; const fb = ctx.createGain(); fb.gain.value = 0.35; delay.connect(fb).connect(delay); delay.connect(lp);
  let bar = 0, alive = true;
  const play = () => {
    if (!alive) return;
    const ch = M.chords[bar++ % M.chords.length], t = ctx.currentTime;
    for (const iv of ch) for (const det of [-4, 4]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = M.wave; o.frequency.value = hz(M.root + iv); o.detune.value = det;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + M.bar * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + M.bar * 1.05);
      o.connect(g).connect(lp); o.start(t); o.stop(t + M.bar * 1.1);
    }
    const steps = Math.round(M.bar * 2);
    for (let k = 0; k < steps; k++) if (Math.random() < M.notes / 2) {
      const n = M.root + 12 + ch[Math.floor(Math.random() * 3)] + (Math.random() < 0.3 ? 12 : 0), tt = t + k * (M.bar / steps);
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = hz(n);
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.04, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 1.6);
      o.connect(g); g.connect(lp); g.connect(delay); o.start(tt); o.stop(tt + 1.7);
    }
    m.timer = setTimeout(play, M.bar * 1000);
  };
  play();
  m.stop = () => { alive = false; clearTimeout(m.timer); out.disconnect(); };
}

// The island soundscape follows where you are: shore = 0 (deep inland) .. 1 (at the water), day = 0 (night) .. 1
const islandMix = { shore: 0.5, day: 1, apply: null };
export function setIslandMix(shore, day) { islandMix.shore = shore; islandMix.day = day; islandMix.apply?.(); }
export function stopMusic() { if (mus) { fadeOut(mus); mus = null; } }
