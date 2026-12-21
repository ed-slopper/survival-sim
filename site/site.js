// AI RPG on its own website. The game was made to talk to a small program on your PC (the launcher); there is none here, so this
// file answers in its place: the story AI runs inside the browser (WebLLM, on your graphics card) or in your own Ollama, and saved
// games are kept in the browser. The game's own files are the same as in the full version.
(() => {
  const CDN = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
  const MODELS = [ // names as the game shows them
    { model: "qwen3-1.7b (in browser)", id: "Qwen3-1.7B-q4f16_1-MLC", sizeGB: 1, vram: 2, why: "Small and quick, for weaker graphics cards; the story is simpler" },
    { model: "qwen3-4b (in browser)", id: "Qwen3-4B-q4f16_1-MLC", sizeGB: 2.3, vram: 4, why: "The best balance: a good story on most gaming PCs" },
    { model: "qwen3-8b (in browser)", id: "Qwen3-8B-q4f16_1-MLC", sizeGB: 4.6, vram: 7, why: "The best story in the browser; needs a card with 8 GB or more" }];
  const REC = MODELS[1].model, $ = id => document.getElementById(id), get = k => localStorage.getItem(k), set = (k, v) => localStorage.setItem(k, v);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  const net = window.fetch.bind(window);
  const mine = () => JSON.parse(get("site_models") || "[]"), own = () => get("site_ollama") || ""; // in-browser models you have; the address of your Ollama, once you chose it
  let pulls = {}, tags = [], gpu = "";

  // ---- the AI inside the browser
  let lib = null, engine = null, loaded = "", loading = null;
  const webllm = () => lib ||= import(CDN).catch(e => { lib = null; throw e; });
  async function load(model, tell = () => {}) {
    if (loaded === model) return engine; if (loading) { await loading.catch(() => {}); if (loaded === model) return engine; }
    const m = MODELS.find(x => x.model === model); if (!m) throw new Error(`there is no ${model} here`);
    loading = (async () => {
      const L = await webllm(), progress = r => tell(Math.round((r.progress || 0) * 100), r.text || "");
      if (!engine) engine = new L.WebWorkerMLCEngine(new Worker("js/worker.js", { type: "module" }), { initProgressCallback: progress }); else engine.setInitProgressCallback(progress);
      loaded = ""; await engine.reload(m.id, { context_window_size: 8192 }); loaded = model; engine.chat.completions.create({ messages: [{ role: "user", content: "Hi" }], max_tokens: 2 }).catch(() => {}); /* the first answer makes the graphics card get ready (up to half a minute): do that while the player picks a world */ if (!mine().includes(model)) set("site_models", JSON.stringify([...mine(), model]));
    })();
    try { await loading; } finally { loading = null; } return engine;
  }
  // The answer's exact form, without a single needless space or line break: a third fewer words to write than ordinary JSON, so a
  // third less waiting. Descriptions that only the picture and sound AIs would read are left out.
  const UNREAD = new Set(["image_prompt", "background_describe", "music_describe", "describe"]);
  const MOST = { features: 14, people: 5, items: 7, exits: 4, things: 7, gained: 8 }; // small AIs can go on listing things for ever
  const PICTURES = [..."🪙💰💎💍👑📿🔑🗝📜📖📕🗺✉🖋🕯🏮🔦🔥🪵🪨🧱🪓🔨⛏🔧🪛🔩⚙🪚🧰🗡⚔🏹🛡🪃🔫💣🔪🍴🥄🍽🏺🍶🍺🍷🫖☕🧪⚗🩹💊🌿🍃🍀🌾🌸🌹🍄🌰🥥🍎🍌🍇🍓🍊🥕🥔🧅🌽🍞🥐🧀🥚🍖🍗🥩🐟🦐🍯🧂🥣🍲🥧🍰👕👖🧥👗👢👞🥾🧤🧣🎩🪖👓🎒👜🧺📦🪣🧹🪢🧵🧶🪡🪶🦴🐚🪞🪟🚪🪑🛏🔔🎵🪕🥁🎲🎭🗿⚱🏆🔮⏳🧭🔭🔬📷📱💻🔋💡📡🧲🧸⚓🛶⛺🚩🎣🪤🐴🐾"];
  function grammar(schema) {
    const rules = ['str ::= "\\"" ([^"\\\\\\x00-\\x1f] | "\\\\" ["\\\\/bfnrt])* "\\""', 'name ::= "\\"" [^"\\\\\\x00-\\x1f]+ "\\""', `emoji ::= ${PICTURES.map(e => JSON.stringify(JSON.stringify(e))).join(" | ")}`, 'note ::= "\\"" [^"\\\\\\x00-\\x1f]* "\\""', 'int ::= "-"? [0-9]{1,6}', 'num ::= "-"? [0-9]{1,5} ("." [0-9]{1,2})?', 'bool ::= "true" | "false"'], lit = s => JSON.stringify(s);
    const of = (s, key) => {
      if (s.enum) return "(" + s.enum.map(v => lit(JSON.stringify(v))).join(" | ") + ")";
      if (s.type === "object") { const id = "o" + rules.length; rules.push(""); const at = rules.length - 1;
        rules[at] = `${id} ::= "{" ` + Object.entries(s.properties).filter(([k]) => !UNREAD.has(k)).map(([k, v], i) => { const one = `${lit((i ? "," : "") + JSON.stringify(k) + ":")} ${k === "emoji" || k === "note" || k === "name" && !v.enum ? k : of(v, k)}`; return i && s.required && !s.required.includes(k) ? `(${one})?` : one; }).join(" ") + ' "}"'; return id; }
      if (s.type === "array") { const it = of(s.items), lo = s.minItems || 0, hi = s.maxItems || MOST[key] || 4; const more = `("," ${it}){${Math.max(0, lo - 1)},${hi - 1}}`; return lo ? `("[" ${it} ${more} "]")` : `("[" (${it} ${more})? "]")`; }
      return { string: "str", integer: "int", number: "num", boolean: "bool" }[s.type];
    };
    const root = of(schema); return [`root ::= ${root}`, ...rules].join("\n");
  }
  async function browserChat(b, signal) {
    if (b.format?.properties?.old_places) return json({ message: { content: "{}" }, eval_count: 0, total_duration: 0 }); // the lands keep the names the game made up: naming them all would take a minute before you could start
    const t0 = performance.now(), e = await load(b.model, (p, t) => { const el = $("storyLoadText"); if (el && p < 100) el.textContent = `waking the story AI… ${p}%`; }), t1 = performance.now(), o = b.options || {};
    if (signal?.aborted) throw new DOMException("cancelled", "AbortError");
    const stop = () => e.interruptGenerate(); signal?.addEventListener("abort", stop);
    try {
      const r = await e.chat.completions.create({ messages: b.messages, temperature: o.temperature ?? 0.7, max_tokens: o.num_predict || 1200, ...(o.top_k === 1 ? { top_p: 0.01 } : {}), ...(o.seed != null ? { seed: o.seed } : {}), extra_body: { enable_thinking: false },
        ...(b.format ? { response_format: { type: "grammar", grammar: grammar(b.format) } } : {}) });
      if (signal?.aborted) throw new DOMException("cancelled", "AbortError");
      const x = r.usage?.extra || {}; console.debug(`story AI: ${r.usage?.prompt_tokens} words read, ${r.usage?.completion_tokens} written, ${Math.round(x.decode_tokens_per_s)}/s, first after ${x.time_to_first_token_s?.toFixed(1)} s (form ${x.grammar_init_s?.toFixed(1)} s)`);
      return json({ message: { content: r.choices[0].message.content || "" }, eval_count: r.usage?.completion_tokens || 0, total_duration: (performance.now() - t0) * 1e6, load_duration: (t1 - t0) * 1e6 });
    } finally { signal?.removeEventListener("abort", stop); }
  }

  // ---- saved games, in this browser
  let dbp = null; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open("airpg-site-saves", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const store = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction("s", mode), q = f(t.objectStore("s")); t.oncomplete = () => ok(q?.result); t.onerror = () => no(t.error); }); };
  async function saves(u, o) {
    const id = u.searchParams.get("id"), card = u.searchParams.get("card") ? "card/" : "game/";
    if (o?.method === "POST") { if (u.searchParams.get("delete")) await store("readwrite", s => { s.delete("card/" + id); return s.delete("game/" + id); }); else await store("readwrite", s => s.put(String(o.body), card + id)); return json({ ok: true }); }
    if (id) { const t = await store("readonly", s => s.get("game/" + id)); return t ? new Response(t) : json({}, 404); }
    return json((await store("readonly", s => s.getAll(IDBKeyRange.bound("card/", "card/\uffff")))).map(t => JSON.parse(t)));
  }

  // ---- your own Ollama
  async function findOllama(url) { const r = await net(url + "/api/tags", { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error("it answered " + r.status); tags = (await r.json()).models?.map(m => m.name) || []; return tags; }

  async function models() {
    if (own() && !tags.length) await findOllama(own()).catch(() => {});
    const has = navigator.gpu ? mine() : [], chosen = JSON.parse(get("dream_settings") || "{}").llm || "";
    return { hardware: { gpus: [{ name: gpu || (navigator.gpu ? "graphics card with WebGPU" : "") }], vramGB: 0, ramGB: `${navigator.deviceMemory || "?"}+` },
      llm: { recommended: tags.length ? chosen : REC, installed: [...has, ...tags], caps: {}, catalog: navigator.gpu ? MODELS : [], visionCatalog: [], pulls },
      image: { active: "", ready: false, recommended: "", serverInstalled: true, tiers: [] }, sound: { models: [], ready: false, serverInstalled: true } };
  }
  function pull(model) { pulls[model] = { pct: 0 }; return load(model, (p, text) => { pulls[model] = { pct: Math.min(99, p), text }; }).then(() => { pulls[model] = { done: true }; }, e => { pulls[model] = { error: e.message }; throw e; }); }

  // ---- standing in for the launcher
  window.fetch = async (input, o) => {
    const s = typeof input === "string" ? input : input.url;
    if (/^http:\/\/127\.0\.0\.1:(11434|8767)\//.test(s)) throw new TypeError("not on the website"); // never knock on a visitor's PC unasked
    if (!/^\/(api|ollama|sd|sound|whisper|kev)\//.test(s)) return net(input, o);
    const u = new URL(s, location.origin), p = u.pathname, name = u.searchParams.get("name");
    if (p === "/ollama/api/chat") { const b = JSON.parse(o.body); return MODELS.some(m => m.model === b.model) ? browserChat(b, o.signal) : own() ? net(own() + "/api/chat", { ...o, headers: { "Content-Type": "application/json" } }) : json({ error: "choose a story AI first (⚙)" }); }
    if (p === "/api/rpgsaves") return saves(u, o);
    if (p === "/api/models") return json(await models());
    if (p === "/api/models/get") { if (MODELS.some(m => m.model === name)) pull(name).catch(() => {}); return json({ ok: true }); }
    if (p === "/api/status") return json({ imagegen: false });
    if (p === "/api/music") return json({ files: [] });
    return json({ ok: true });
  };

  // ---- the first visit: where should the story AI run?
  const settings = JSON.parse(get("dream_settings") || "{}"); let ready = mine().includes(settings.llm) && navigator.gpu || own() && settings.llm;
  if (settings.pics !== false) set("dream_settings", JSON.stringify({ view3d: true, ...settings, pics: false })); // the picture AI only comes with the full version
  const say = (t, bad) => { $("wNote").textContent = t; $("wNote").classList.toggle("bad", !!bad); };
  async function use(model) { const S = JSON.parse(get("dream_settings") || "{}"); S.llm = model; set("dream_settings", JSON.stringify(S)); if (window.dream) { dream.S.llm = model; await dream.refreshModels(); } $("welcome").classList.add("hidden"); if (!window.dream?.G?.turn) $("gear").click(); }
  function welcome() {
    $("welcome").classList.remove("hidden"); if (own()) $("wUrl").value = own();
    $("wModel").innerHTML = MODELS.map(m => `<option value="${m.model}"${m.model === REC ? " selected" : ""}>${m.model.split(" ")[0]} - ${mine().includes(m.model) ? "ready" : `${m.sizeGB} GB, once`}</option>`).join("");
    const why = () => { $("wWhy").textContent = MODELS.find(m => m.model === $("wModel").value).why + "."; }; $("wModel").onchange = why; why();
    if (!navigator.gpu) { $("wGo").disabled = $("wModel").disabled = true; $("wWhy").textContent = "This browser can't use the graphics card for AI (no WebGPU). Try the newest Chrome or Edge on a computer, or use Ollama below."; }
  }
  document.addEventListener("DOMContentLoaded", () => {
    if (mine().includes(settings.llm) && navigator.gpu) load(settings.llm).catch(() => {}); // wake it at once
    $("home").href = "https://github.com/ed-slopper/survival-sim"; $("home").title = "The full version with pictures, on GitHub";
    $("wGo").onclick = async () => {
      const model = $("wModel").value; $("wGo").disabled = $("wOwn").disabled = $("wModel").disabled = true; $("wBar").classList.remove("hidden"); say("Getting ready…");
      const t = setInterval(() => { const p = pulls[model]; if (p?.pct != null) { $("wBar").firstElementChild.style.width = p.pct + "%"; say(/fetch|cache/i.test(p.text || "") && !/loading model from cache/i.test(p.text) ? `Downloading the story AI: ${p.pct}%. This happens only once.` : `Starting the story AI: ${p.pct}%`); } }, 300);
      try { await pull(model); say(""); await use(model); } catch (e) { say(`That didn't work: ${e.message}`, true); }
      clearInterval(t); $("wGo").disabled = $("wOwn").disabled = $("wModel").disabled = false; $("wBar").classList.add("hidden");
    };
    $("wOwn").onclick = async () => {
      const url = $("wUrl").value.trim().replace(/\/+$/, "") || "http://127.0.0.1:11434"; say("Looking for Ollama… (if the browser asks to reach devices on your network, allow it)");
      try { const list = await findOllama(url); if (!list.length) return say("Ollama answered, but it has no models yet. Run: ollama pull qwen3:4b", true); set("site_ollama", url); await use(list.find(n => /^qwen3:(4|8|14)b/.test(n)) || list[0]); say(""); }
      catch { say(`No answer from ${url}. Ollama must be running and must allow this site - see "How?".`, true); }
    };
    $("wClose").onclick = () => $("welcome").classList.add("hidden"); $("aiBtn").onclick = () => { say(""); welcome(); };
    $("wOrigin").textContent = `setx OLLAMA_ORIGINS "${location.origin}"`;
    if (!ready) welcome();
  });
  navigator.gpu?.requestAdapter().then(a => { gpu = [a?.info?.vendor, a?.info?.architecture].filter(Boolean).join(" "); }).catch(() => {});
})();
