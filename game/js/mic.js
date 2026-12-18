// Hold-to-talk voice input, shared by every scenario.
// Uses the local whisper.cpp server (offline, via the launcher's /whisper/ proxy) when it is running,
// otherwise the browser's speech recognition (Chrome/Edge, online). Never throws.
//
// const mic = createMic({ button, input, onText: text => ..., onMessage: msg => ..., isBusy: () => false });
// mic.start() / mic.stop() / mic.toggle(); await mic.detect() once at start-up.

export function createMic({ button, input, onText, onMessage = () => {}, isBusy = () => false, placeholder = "" }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let whisper = false;
  const resetPh = () => { input.placeholder = placeholder || input.dataset.ph || input.placeholder; };
  input.dataset.ph ||= input.placeholder;

  // ---- offline: record raw audio, encode 16 kHz WAV, send to whisper.cpp
  const local = { ctx: null, stream: null, node: null, chunks: [], rate: 48000, on: false };
  async function startLocal() {
    if (local.on || isBusy()) return;
    local.on = true; local.chunks = [];
    button.classList.add("on"); input.value = ""; input.placeholder = "🎤 listening… release V (or click 🎙) to send";
    try {
      local.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      local.ctx = new AudioContext(); local.rate = local.ctx.sampleRate;
      const src = local.ctx.createMediaStreamSource(local.stream);
      local.node = local.ctx.createScriptProcessor(4096, 1, 1);
      local.node.onaudioprocess = e => { if (local.on) local.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
      src.connect(local.node); local.node.connect(local.ctx.destination);
      if (!local.on) stopLocal(); // released before the mic opened
    } catch (err) {
      local.on = false; button.classList.remove("on"); resetPh();
      onMessage(`Microphone unavailable: ${err.message}. Check the browser's microphone permission (🔒 in the address bar).`);
    }
  }
  async function stopLocal() {
    if (!local.on && !local.ctx) return;
    local.on = false; button.classList.remove("on");
    local.node?.disconnect(); local.stream?.getTracks().forEach(t => t.stop());
    const rate = local.rate; await local.ctx?.close(); local.ctx = null;
    const total = local.chunks.reduce((s, c) => s + c.length, 0);
    if (total < rate * 0.3) { resetPh(); return; } // too short
    const pcm = new Float32Array(total); let o = 0; for (const c of local.chunks) { pcm.set(c, o); o += c.length; }
    input.placeholder = "📝 transcribing…";
    try {
      const fd = new FormData();
      fd.append("file", new Blob([wav16k(pcm, rate)], { type: "audio/wav" }), "speech.wav");
      fd.append("response_format", "json"); fd.append("temperature", "0");
      const j = await (await fetch("/whisper/inference", { method: "POST", body: fd })).json();
      const text = String(j.text || "").replace(/\[[^\]]*\]|\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
      resetPh();
      if (text) onText(text); else onMessage("Didn't catch that.");
    } catch (err) { resetPh(); onMessage(`Voice transcription failed: ${err.message}`); }
  }

  // ---- online: browser speech recognition, restarted while the key is held (Chrome stops on pauses)
  let rec = null, on = false, text = "", fin = "", interim = "";
  function startBrowser() {
    if (!SR) { onMessage("Voice input needs Chrome or Edge, or offline voice (say yes to it when start.bat asks)."); return; }
    if (on || isBusy()) return;
    on = true; text = ""; input.value = ""; button.classList.add("on");
    begin();
  }
  function begin() {
    fin = ""; interim = "";
    rec = new SR(); rec.lang = "en-US"; rec.interimResults = true; rec.continuous = true;
    rec.onresult = ev => {
      fin = ""; interim = "";
      for (let i = 0; i < ev.results.length; i++) (ev.results[i].isFinal ? (fin += ev.results[i][0].transcript + " ") : (interim += ev.results[i][0].transcript + " "));
      input.value = (text + fin + interim).trim();
    };
    rec.onerror = ev => {
      if (ev.error === "no-speech" || ev.error === "aborted") return;
      const why = { "not-allowed": "microphone permission was blocked (click the 🔒 in the address bar to allow it)",
        network: "this browser's online speech service isn't reachable. Restart start.bat and say yes to offline voice",
        "audio-capture": "no microphone found" }[ev.error] || ev.error;
      onMessage(`Voice input stopped: ${why}.`); on = false;
    };
    rec.onend = () => { text += fin + interim; rec = null; if (on) { try { begin(); } catch { finish(); } } else finish(); };
    rec.start();
  }
  function stopBrowser() { if (!on) return; on = false; if (rec) rec.stop(); else finish(); }
  function finish() { button.classList.remove("on"); const t = text.trim(); text = ""; input.value = ""; if (t) onText(t); }

  const api = {
    async detect() { try { whisper = !!(await (await fetch("/api/status")).json()).whisper; } catch { whisper = false; }
      button.title = whisper ? "Hold V or click to talk (offline voice)" : "Hold V or click to talk (browser voice: Chrome/Edge, online)"; return whisper; },
    get offline() { return whisper; },
    get active() { return on || local.on; },
    start() { return whisper ? startLocal() : startBrowser(); },
    stop() { return whisper ? stopLocal() : stopBrowser(); },
    toggle() { return api.active ? api.stop() : api.start(); },
  };
  button.addEventListener("click", () => api.toggle());
  return api;
}

function wav16k(pcm, rate) {
  const ratio = rate / 16000, n = Math.floor(pcm.length / ratio), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const str = (off, s) => [...s].forEach((ch, i) => v.setUint8(off + i, ch.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVE"); str(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * ratio), b = Math.min(pcm.length, Math.floor((i + 1) * ratio));
    let s = 0; for (let k = a; k < b; k++) s += pcm[k]; s /= Math.max(1, b - a);
    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true);
  }
  return buf;
}
