// Spoken lines for every scenario.
// Engine "kokoro": Kokoro-82M neural voices running in the browser (Apache-2.0). The model (~90 MB) is downloaded
//   once from huggingface.co after the player agrees, then cached by the browser. WebGPU if available, else WASM.
// Engine "system": the voices built into Windows / the browser (speechSynthesis). Always available, no download.
// Lines play one after another; speak() never throws.

const KOKORO_URL = "https://cdn.jsdelivr.net/npm/kokoro-js@1/+esm";
const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
export const KOKORO_VOICES = {
  female: ["af_heart", "af_bella", "bf_emma", "af_nicole", "af_kore", "af_aoede", "af_sarah", "bf_isabella"],
  male: ["am_michael", "am_fenrir", "am_puck", "bm_george", "bm_fable", "am_echo", "bm_lewis", "am_eric"],
};

let storageKey = "voice_engine", engine = "off";   // "system" | "kokoro" | "off"
let tts = null, loading = null, actx = null, onStatus = () => {}, onTalk = () => {};
const queue = []; let playing = false;

export function voiceEngine() { return engine; }
export function onVoiceStatus(fn) { onStatus = fn; }
export function onSpeaking(fn) { onTalk = fn; } // fn(true) when a line is really heard, fn(false) when it ends

// Ask once before downloading the model; remembers the answer.
export async function setVoiceEngine(e) {
  if (e === "kokoro" && localStorage.getItem("kokoro_ok") !== "1") {
    if (!confirm("Natural AI voices use Kokoro (open source, runs on this PC).\nIt downloads about 90 MB once from huggingface.co, then works offline.\n\nDownload it now?")) return engine;
    localStorage.setItem("kokoro_ok", "1");
  }
  engine = e; localStorage.setItem(storageKey, e);
  if (e === "kokoro") loadKokoro();
  return engine;
}

function loadKokoro() {
  loading ||= (async () => {
    onStatus("loading voices…");
    const { KokoroTTS } = await import(KOKORO_URL);
    const tryLoad = (device, dtype) => KokoroTTS.from_pretrained(MODEL, { device, dtype, progress_callback: p => { if (p?.progress) onStatus(`downloading voices ${Math.round(p.progress)}%`); } });
    try { tts = navigator.gpu ? await tryLoad("webgpu", "fp32") : await tryLoad("wasm", "q8"); }
    catch (e) { console.warn("Kokoro WebGPU failed, trying WASM", e); tts = await tryLoad("wasm", "q8"); }
    onStatus("");
    return tts;
  })().catch(e => { console.warn("Kokoro unavailable, using system voices", e); onStatus(""); engine = "system"; loading = null; return null; });
  return loading;
}
// Each scenario keeps its own setting; call once at start-up.
export function configureVoice(key, fallback) {
  storageKey = key; engine = localStorage.getItem(key) || fallback;
  if (engine === "kokoro") { if (localStorage.getItem("kokoro_ok") === "1") loadKokoro(); else engine = "system"; }
  return engine;
}

// who: { voice: index or kokoro id, gender: "female"|"male"|..., pitch?, rate? }
export function speak(text, who = {}) {
  text = String(text || "").replace(/^[^:]{1,40}:\s*/, "").replace(/[*_#]/g, "").trim();
  if (!text || engine === "off") return;
  queue.push({ text, who }); pump();
}
export function stopSpeaking() { queue.length = 0; speechSynthesis.cancel(); }

async function pump() {
  if (playing) return;
  const job = queue.shift(); if (!job) return;
  playing = true;
  try { engine === "kokoro" && (tts || (await loadKokoro())) ? await sayKokoro(job) : await saySystem(job); }
  catch (e) { console.warn("speech failed", e); try { await saySystem(job); } catch {} }
  onTalk(false); playing = false; pump();
}

function kokoroVoice(who) {
  if (typeof who.voice === "string" && who.voice.includes("_")) return who.voice;
  const list = who.gender === "female" ? KOKORO_VOICES.female : who.gender === "male" ? KOKORO_VOICES.male : [...KOKORO_VOICES.female, ...KOKORO_VOICES.male];
  return list[(Number(who.voice) || 0) % list.length];
}
async function sayKokoro({ text, who }) {
  const audio = await tts.generate(text, { voice: kokoroVoice(who), speed: who.rate || 1 });
  const samples = audio.audio || audio.data, rate = audio.sampling_rate || 24000;
  actx ||= new AudioContext();
  const buf = actx.createBuffer(1, samples.length, rate); buf.copyToChannel(samples, 0);
  const src = actx.createBufferSource(); src.buffer = buf;
  if (who.playback) src.playbackRate.value = who.playback; // < 1: deeper and slower (an old storyteller)
  if (who.deep) { // a warm low end and a little room around the voice
    const lo = actx.createBiquadFilter(); lo.type = "lowshelf"; lo.frequency.value = 220; lo.gain.value = 6;
    const dry = actx.createGain(), wet = actx.createGain(), dl = actx.createDelay(); dl.delayTime.value = 0.045; wet.gain.value = 0.18;
    src.connect(lo); lo.connect(dry).connect(actx.destination); lo.connect(dl).connect(wet).connect(actx.destination);
  } else if (who.radio) { // communicator: band-limited and a little crunchy
    const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 400;
    const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200;
    src.connect(hp).connect(lp).connect(actx.destination);
  } else src.connect(actx.destination);
  await new Promise(res => { src.onended = res; src.start(); onTalk(true); });
}

let sysVoices = [];
const loadSys = () => { sysVoices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); };
loadSys(); speechSynthesis.onvoiceschanged = loadSys;
function saySystem({ text, who }) {
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    const n = Number(who.voice) || 0;
    if (sysVoices.length) u.voice = (who.sysVoice && sysVoices.find(v => who.sysVoice.test(v.name))) || sysVoices[n % sysVoices.length];
    u.pitch = who.pitch ?? 0.8 + (n * 0.13) % 0.5; u.rate = who.rate ?? 1.05;
    let over = false; const end = () => { over = true; res(); };
    u.onstart = () => { if (!over) onTalk(true); }; u.onend = u.onerror = end;
    speechSynthesis.speak(u);
    setTimeout(end, who.maxMs || 15000); // never block the queue
  });
}
