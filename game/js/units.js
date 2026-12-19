// Units the player sees. The simulation and the AI's numbers stay metric (grams, ml, metres, °C);
// everything shown on screen goes through here. Default: US / imperial (lb, oz, ft, mi, fl oz, °F).
export const units = { imperial: localStorage.getItem("adrift_units") !== "metric" };
export function setUnits(imperial) { units.imperial = imperial; localStorage.setItem("adrift_units", imperial ? "imperial" : "metric"); }

const r1 = n => (Math.round(n * 10) / 10).toString();
const big = n => Math.round(n).toLocaleString("en-US");

// a mass in grams
export function mass(g) {
  if (!units.imperial) return g >= 1000 ? `${r1(g / 1000)} kg` : `${g < 10 ? r1(g) : Math.round(g)} g`;
  const lb = g / 453.592;
  if (lb >= 1) return `${lb >= 100 ? big(lb) : r1(lb)} lb`;
  return `${r1(g / 28.3495)} oz`;
}
// a carried total in kg
export const kg = k => units.imperial ? `${r1(k * 2.20462)} lb` : `${k} kg`;
// a distance in metres
export function dist(m) {
  if (!units.imperial) return m < 1000 ? `${Math.round(m)} m` : `${r1(m / 1000)} km`;
  const ft = m * 3.28084;
  return ft < 1000 ? `${Math.round(ft)} ft` : `${r1(m / 1609.34)} mi`;
}
export const temp = c => units.imperial ? `${r1(c * 9 / 5 + 32)} °F` : `${c} °C`;
export const tempDelta = dc => units.imperial ? r1(dc * 9 / 5) : r1(dc);
export const volume = ml => units.imperial ? (ml >= 946 ? `${r1(ml / 946.353)} qt` : `${r1(ml / 29.5735)} fl oz`) : `${Math.round(ml)} ml`;

// metric amounts written inside text (AI narration, item descriptions, old log lines) -> imperial
const NUM = String.raw`(\d+(?:[.,]\d+)?)`;
const conv = [
  [new RegExp(String.raw`${NUM}\s?(?:kilograms?|kgs?)\b`, "gi"), n => mass(n * 1000)],
  [new RegExp(String.raw`${NUM}\s?(?:grams?|g)\b(?![a-z])`, "gi"), n => mass(n)],
  [new RegExp(String.raw`${NUM}\s?(?:millilit(?:re|er)s?|ml)\b`, "gi"), n => volume(n)],
  [new RegExp(String.raw`${NUM}\s?(?:lit(?:re|er)s?|l)\b(?![a-z])`, "gi"), n => volume(n * 1000)],
  [new RegExp(String.raw`${NUM}\s?(?:kilomet(?:re|er)s?|km)\b`, "gi"), n => dist(n * 1000)],
  [new RegExp(String.raw`${NUM}\s?(?:centimet(?:re|er)s?|cm)\b`, "gi"), n => { const i = n / 2.54; return i >= 24 ? `${r1(i / 12)} ft` : `${r1(i)} in`; }],
  [new RegExp(String.raw`${NUM}\s?(?:millimet(?:re|er)s?|mm)\b`, "gi"), n => `${r1(n / 25.4)} in`],
  [new RegExp(String.raw`${NUM}\s?(?:met(?:re|er)s?|m)\b(?![a-z])`, "gi"), n => dist(n)],
  [new RegExp(String.raw`${NUM}\s?°\s?C\b`, "g"), n => temp(n)],
];
export function imperialText(s) {
  if (!units.imperial || !s) return s;
  let out = String(s);
  for (const [re, f] of conv) out = out.replace(re, (m, n) => f(parseFloat(String(n).replace(/,(?=\d{3}\b)/g, "").replace(",", "."))));
  return out;
}
