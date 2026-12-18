// Word -> emoji lookup, so any new item the player makes gets a placeholder "model".
// Uses the open-source emojilib keyword list (MIT) from a CDN, plus local overrides
// for survival words it doesn't cover well. Works with overrides only if offline.

export const OVERRIDES = {
  hook: "🪝", "fish hook": "🪝", "fishing hook": "🪝", tab: "🔩", "pull tab": "🔩", "can tab": "🔩",
  line: "🧵", "fishing line": "🧵", thread: "🧵", string: "🧵", fiber: "🧵", fibre: "🧵", yarn: "🧶",
  lace: "🪢", shoelace: "🪢", rope: "🪢", cord: "🪢", knot: "🪢", strip: "🎗️", rag: "🧻", cloth: "🧻", bandage: "🩹",
  can: "🥫", "beer can": "🍺", beer: "🍺", bottle: "🧴", cup: "🥤", bowl: "🥣", container: "🫙",
  blade: "🔪", knife: "🔪", shard: "🔪", sharp: "🔪", edge: "🔪", spear: "🔱",
  hat: "👒", cap: "🧢", shade: "⛱️", mirror: "🪞", signal: "🪞", reflector: "🪞",
  fish: "🐟", bait: "🪱", meat: "🥩", flesh: "🥩", bone: "🦴", water: "💧", rain: "🌧️",
  plank: "🪵", wood: "🪵", stick: "🥢", net: "🕸️", float: "🛟", hair: "➰", tooth: "🦷", blood: "🩸",
  shirt: "👕", jeans: "👖", shoe: "👟", sneaker: "👟", belt: "🪢", sock: "🧦", pocket: "👝", bag: "👝", pouch: "👝",
  sling: "🎒", pack: "🎒", fire: "🔥", lens: "🔍", sail: "⛵", paddle: "🛶", oar: "🛶", button: "🔘", rivet: "🔘", wire: "➰",
};

let index = null; // keyword -> emoji

export async function loadEmojiIndex() {
  try {
    const res = await fetch("https://cdn.jsdelivr.net/npm/emojilib@3.0.12/dist/emoji-en-US.json");
    const data = await res.json(); // { "🪝": ["hook", "fishing", ...], ... }
    index = new Map();
    for (const [emoji, words] of Object.entries(data)) {
      for (const w of words) {
        const k = w.toLowerCase().replace(/_/g, " ");
        if (!index.has(k)) index.set(k, emoji);
      }
    }
  } catch {
    index = new Map(); // offline: overrides only
  }
}

// Try whole phrases first, then the last word ("bent aluminum hook" -> "hook"), then any word.
export function emojiFor(phrases, fallback = "📦") {
  const cands = [];
  for (const p of phrases) {
    if (!p) continue;
    const s = String(p).toLowerCase().replace(/[^a-z\s-]/g, " ").replace(/\s+/g, " ").trim();
    if (!s) continue;
    const words = s.split(" ");
    cands.push(s, words.slice(-2).join(" "), words[words.length - 1], ...words.slice().reverse());
  }
  for (const c of cands) if (OVERRIDES[c]) return OVERRIDES[c];
  for (const c of cands) if (OVERRIDES[c.replace(/s$/, "")]) return OVERRIDES[c.replace(/s$/, "")];
  if (index) for (const c of cands) { if (c.length > 2 && index.has(c)) return index.get(c); }
  return fallback;
}
