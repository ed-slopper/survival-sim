// AI RPG: your body. Food, water, energy and injuries, kept by the game: the story AI reports what happens, but time always makes you
// hungry, thirsty and tired, and a hurt leg is something wrong with YOU, never a thing in your bag.
const PARTS = "legs?|knees?|ankles?|foot|feet|toes?|thighs?|shins?|hips?|arms?|elbows?|wrists?|hands?|fingers?|shoulders?|heads?|skull|face|eyes?|ears?|nose|jaw|neck|back|chest|ribs?|side|stomach|belly|skin|muscles?";
const HURT = "hurt|hurting|injured|sprained|broken|fractured|twisted|bruised|bleeding|cut|gashed|wounded|sore|burned|burnt|swollen|infected|bitten|scraped|cracked|dislocated|numb|frostbitten|aching|grazed|scratched|torn|strained|pulled|stubbed|bloody";
const NOUNS = "injury|wound|sprain|pain|bruises?|burns?|cuts?|fracture|gash|ache|infection|bite|scratch|scrape|graze|strain|cramps?";
const LONE = "concussion|fever|infection|poisoning|poisoned|food poisoning|sickness|illness|nausea|bleeding|hypothermia|heatstroke|heat exhaustion|frostbite|sunburn|headache|hunger|thirst|exhaustion|fatigue|dehydration|dizziness|blood loss|injury|minor injury|wound|bruise|bruises|sprain|fracture|gash|cold|the flu|disease|infected wound|flesh wound|open wound|snake ?bite|limp";
const HOW = "an?|the|your|my|slightly|badly|minor|mild|small|slight|serious|severe|deep|left|right";
const AILS = [`(?:${HURT})(?: (?:left|right|lower|upper))* (?:${PARTS})`, `(?:${PARTS}) (?:${NOUNS})`, `(?:${LONE})`, `(?:${NOUNS}) (?:on|to|in) (?:(?:the|your|my) )?(?:left |right )?(?:${PARTS})`].map(s => new RegExp(`^(?:(?:${HOW}) )*${s}$`, "i"));
export const isAilment = name => { const n = String(name || "").trim(); return AILS.some(r => r.test(n)); };

export const NEEDS = { food: ["🍞", "Food"], water: ["💧", "Water"], energy: ["⚡", "Energy"] };
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : b));
export const GRADE = ["", "minor", "serious", "severe"];
const HEAL_H = [0, 24, 96, 240];
export function body(c) { for (const k of Object.keys(NEEDS)) c[k] ??= k === "energy" ? 90 : 80; c.injuries ||= []; return c; }
// which ability an injury gets in the way of
function harms(name) { return /leg|knee|ankle|foot|feet|toe|thigh|shin|hip|limp/i.test(name) ? "Agility" : /arm|elbow|wrist|hand|finger|shoulder/i.test(name) ? "Strength" : /head|skull|concuss|dizz|fever/i.test(name) ? "Wits" : /\b(eyes?|ears?|nose|face)\b/i.test(name) ? "Insight" : "Endurance"; }
const grade = (g, name) => { const n = GRADE.indexOf(String(g || "").toLowerCase()); return n > 0 ? n : /severe|broken|fractur|badly|deep/i.test(name) ? 3 : /serious|sprain|dislocat|infect|concuss|bleed/i.test(name) ? 2 : 1; };
const plain = s => String(s || "").toLowerCase().replace(/\b(an?|the|your|my|slightly|badly|minor|mild|serious|severe|deep|small|slight)\b/g, "").replace(/\s+/g, " ").trim();
const partOf = s => (new RegExp(`\\b(${PARTS})\\b`, "i").exec(s) || [])[1]?.toLowerCase().replace(/s$/, "") || "";
const sideOf = s => (/\b(left|right)\b/i.exec(s) || [])[1]?.toLowerCase() || "";
const alike = (a, b) => plain(a) === plain(b) || !!partOf(a) && partOf(a) === partOf(b) && (!sideOf(a) || !sideOf(b) || sideOf(a) === sideOf(b));
export function hurt(c, name, how, now) { // returns the injury if it is new or worse than before, else null
  body(c); const g = grade(how, String(name || "")); name = plain(name).slice(0, 40); if (!name || /^(hunger|thirst|exhaustion|fatigue|dehydration|none|nothing|n\/a|no injur.*|unhurt|uninjured)$/.test(name)) return null;
  const old = c.injuries.find(i => alike(i.name, name)); if (old) { if (g <= old.grade) return null; Object.assign(old, { grade: g, treated: false, name, until: now + HEAL_H[g] * 60 }); return old; }
  const it = { name, grade: g, since: now, until: now + HEAL_H[g] * 60, stat: harms(name) }; c.injuries.push(it); if (c.injuries.length > 8) c.injuries.shift(); return it;
}
export const heal = (c, name) => { const n = body(c).injuries.findIndex(i => alike(i.name, name)); return n < 0 ? null : c.injuries.splice(n, 1)[0]; };
// what your state takes off a roll with this ability
export function handicap(c, stat) {
  body(c); let n = 0; for (const i of c.injuries) if (i.stat === stat) n -= i.grade;
  for (const k of Object.keys(NEEDS)) if (c[k] < 10) n -= 2; else if (c[k] < 25) n -= 1; return Math.max(-6, n);
}
export const forAI = c => { body(c); const w = k => `${Math.round(c[k])}%${c[k] < 10 ? " - desperate" : c[k] < 25 ? " - badly needs it" : ""}`; return { food: w("food"), water: w("water"), energy: w("energy"), injuries: c.injuries.map(i => `${i.name} (${GRADE[i.grade]})`) }; };

// a turn's worth of time and everything the story says happened to you. t: the AI's answer, min: minutes passed, now: the time after them. Returns lines to show
export function live(c, t, { min, now, input = "", journey = false, dry = false }) {
  body(c); const lines = [], said = String(t.narration || ""), h = min / 60;
  const asked = re => re.test(input) && !/\b(don't|do not|can't|cannot|nothing to|no food|no water|refuse|fail)/i.test(said), sleep = min >= 45 && asked(/\b(sleep|rest|nap|camp|bed|doze|lie down)\b/i);
  const before = { food: c.food, water: c.water, energy: c.energy };
  if (journey) { c.food = clamp(c.food - h * 0.3, Math.min(c.food, 35)); c.water = clamp(c.water - h * 0.3, Math.min(c.water, 40)); c.energy = clamp(c.energy - h * 0.3, Math.min(c.energy, 40)); } // you eat, drink and sleep on the way, but arrive the worse for it
  else { c.food = clamp(c.food - h * (sleep ? 1.6 : 3)); c.water = clamp(c.water - h * (sleep ? 2.5 : 4.5) * (dry ? 1.8 : 1)); c.energy = clamp(c.energy + (sleep ? h * 12.5 : -h * 4)); }
  const lost = (t.lost || []).map(l => l.name).join(" "), add = (k, v) => { c[k] = clamp(c[k] + v); }, num = k => Math.max(-20, Math.min(70, Math.round(Number(t[k]) || 0)));
  const ate = num("food_change"), drank = num("water_change"), rested = num("energy_change");
  if (ate) add("food", ate); else if (asked(/\b(eat|bite|chew|devour|dine|breakfast|lunch|supper|dinner|meal)\b/i) && (lost || /\b(eat|ate|chew|swallow|taste|bite)/i.test(said))) add("food", 25);
  if (drank) add("water", drank); else if (asked(/\b(drink|sip|gulp|quench)\b/i)) add("water", 35);
  if (rested && !sleep) add("energy", Math.max(-3 - min / 10, rested)); // small AIs make every little thing exhausting
  if (!journey) for (const [k, [icon, n]] of Object.entries(NEEDS)) { const d = Math.round(c[k] - before[k]); if (d >= 5) lines.push(`${icon} +${d} ${n.toLowerCase()}`); else if (before[k] >= 25 && c[k] < 25) lines.push(`${icon} ${{ food: "You are very hungry", water: "You are very thirsty", energy: "You are worn out" }[k]}`); }
  // injuries: the ones it names, ones it put in your bag by mistake, and ones it only tells about
  const news = [...(t.injured || []).map(i => [i.name, i.severity]), ...(t.gained || []).filter(g => isAilment(g.name)).map(g => [g.name, ""])];
  t.gained = (t.gained || []).filter(g => !isAilment(g.name));
  if (!news.length && Number(t.hp_change) < 0) { const m = new RegExp(`\\b(hurt|twist|sprain|injur|break|broke|cut|gash|bruis|wound|burn|scrap|scratch)\\w* (?:open )?(?:your|the) (?:left |right )?(${PARTS})\\b`, "i").exec(said);
    if (m) news.push([`${{ hurt: "hurt", twist: "twisted", sprain: "sprained", injur: "injured", break: "broken", broke: "broken", cut: "cut", gash: "gashed", bruis: "bruised", wound: "wounded", burn: "burned", scrap: "scraped", scratch: "scratched" }[m[1].toLowerCase()]} ${m[2]}`, ""]); }
  for (const [n, g] of news) { const it = hurt(c, n, g, now); if (it) lines.push(`🩹 ${it.name}`); }
  for (const n of t.healed || []) { const it = heal(c, n?.name ?? n); if (it) lines.push(`💚 ${it.name} is better`); }
  if (asked(/\b(bandag|splint|treat|dress (?:the|my)|clean (?:the|my)|tend|salve|ointment|medicine|healer|doctor|stitch|first aid)/i)) { // looking after a wound takes the worst off it, once
    const i = c.injuries.filter(i => !i.treated && !news.some(([n]) => alike(n, i.name))).sort((a, b) => (partOf(b.name) && input.toLowerCase().includes(partOf(b.name)) ? 9 : b.grade) - (partOf(a.name) && input.toLowerCase().includes(partOf(a.name)) ? 9 : a.grade))[0];
    if (i) { i.treated = true; i.grade = Math.max(1, i.grade - 1); i.until = now + (i.until - now) / 2; lines.push(`🩹 ${i.name} is treated: ${GRADE[i.grade]} now, and it will heal faster`); } }
  for (const i of [...c.injuries]) { if (sleep) i.until -= min; if (now >= i.until) { c.injuries.splice(c.injuries.indexOf(i), 1); lines.push(`💚 ${i.name} has healed`); } } // they heal twice as fast while you rest
  // what hunger, thirst and bleeding cost you, and what a good night's sleep gives back
  let hp = 0; if (!journey) { if (c.food <= 0) hp += Math.min(h, Math.max(0, h - before.food / 3)) / 8; if (c.water <= 0) hp += Math.min(h, Math.max(0, h - before.water / 4.5)) / 3; if (c.injuries.some(i => i.grade > 2 && /bleed|gash|cut|wound/i.test(i.name))) hp += h / 2; } // only the hours spent with nothing left
  if (hp) { c.ache = (c.ache || 0) + hp; const n = Math.floor(c.ache); if (n > 0) { c.ache -= n; c.hp = Math.max(0, c.hp - n); lines.push(`❤ -${n} HP (${c.water <= 0 ? "thirst" : c.food <= 0 ? "hunger" : "bleeding"})`); } }
  else if (sleep && min >= 240 && c.food > 15 && c.water > 15 && c.hp > 0 && c.hp < c.maxHp) { const n = Math.min(c.maxHp - c.hp, Math.max(1, Math.round(c.maxHp * 0.25 * Math.min(1, min / 480)))); c.hp += n; lines.push(`❤ +${n} HP from sleep`); }
  return lines;
}
