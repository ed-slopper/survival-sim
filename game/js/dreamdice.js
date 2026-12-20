// 3D dice for Dreamwalk: a real polyhedron with numbered faces tumbles across the screen and lands showing the number
// that was ALREADY rolled by the computer (crypto random). The animation only shows it; it never decides anything.
import * as THREE from "three";

const SHAPES = { 4: () => new THREE.TetrahedronGeometry(1), 6: () => new THREE.BoxGeometry(1.3, 1.3, 1.3), 8: () => new THREE.OctahedronGeometry(1),
  12: () => new THREE.DodecahedronGeometry(1), 20: () => new THREE.IcosahedronGeometry(1) };

// faces as lists of triangles, grouped by their normal
function facesOf(geo) {
  const g = geo.toNonIndexed(), p = g.attributes.position, faces = new Map();
  for (let i = 0; i < p.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(p, i), b = new THREE.Vector3().fromBufferAttribute(p, i + 1), c = new THREE.Vector3().fromBufferAttribute(p, i + 2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    const key = n.toArray().map(v => v.toFixed(2)).join(",");
    if (!faces.has(key)) faces.set(key, { n, tris: [] });
    faces.get(key).tris.push([a, b, c]);
  }
  return [...faces.values()];
}
// a ten-sided die (pentagonal trapezohedron): kites around two apexes
function d10Faces() {
  const T = new THREE.Vector3(0, 1, 0), B = new THREE.Vector3(0, -1, 0), ring = [];
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; ring.push(new THREE.Vector3(Math.cos(a), i % 2 ? -0.11 : 0.11, Math.sin(a))); }
  const R = i => ring[(i + 10) % 10], out = [];
  const kite = (apex, a, far, b) => { const tris = [[apex, b, far], [apex, far, a]]; // outward winding
    const n = new THREE.Vector3().subVectors(b, apex).cross(new THREE.Vector3().subVectors(far, apex)).normalize();
    if (n.dot(far) < 0) { tris.forEach(t => t.reverse()); n.negate(); } return { n, tris, apex }; };
  for (let k = 0; k < 5; k++) { out.push(kite(T, R(2 * k), R(2 * k + 1), R(2 * k + 2))); out.push(kite(B, R(2 * k + 1), R(2 * k + 2), R(2 * k + 3))); }
  return out;
}

function numberTexture(label, body, ink) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  g.fillStyle = body; g.fillRect(0, 0, 128, 128);
  const grd = g.createRadialGradient(64, 64, 10, 64, 64, 90); grd.addColorStop(0, "rgba(255,255,255,0.08)"); grd.addColorStop(1, "rgba(0,0,0,0.25)"); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  g.font = `bold ${label.length > 1 ? 44 : 56}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,0.55)"; g.strokeText(label, 64, 66);
  g.fillStyle = ink; g.fillText(label, 64, 66);
  if (label === "6" || label === "9") { g.fillRect(48, 92, 32, 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const STYLES = [{ body: "#6e0d12", ink: "#f0cf7a" }, { body: "#14233f", ink: "#e9e2c8" }];
function buildDie(sides, labels, style) {
  const faces = sides === 10 ? d10Faces() : facesOf(SHAPES[sides]());
  const pos = [], nor = [], uv = [], geo = new THREE.BufferGeometry(), mats = [], info = [];
  faces.forEach((f, fi) => {
    const verts = [...new Set(f.tris.flat())], c = verts.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(verts.length);
    let up;
    if (sides === 6) { const [a, b] = f.tris[0]; up = a.clone().add(b).multiplyScalar(0.5).sub(c); }
    else up = (f.apex || f.tris[0][0]).clone().sub(c);
    up.sub(f.n.clone().multiplyScalar(up.dot(f.n))).normalize();
    const right = up.clone().cross(f.n).normalize();
    const r = Math.max(...verts.map(v => v.distanceTo(c))) * (sides === 10 ? 1.25 : sides === 4 ? 1.35 : 1.05);
    const start = pos.length / 3;
    for (const t of f.tris) for (const v of t) {
      pos.push(v.x, v.y, v.z); nor.push(f.n.x, f.n.y, f.n.z);
      const d = v.clone().sub(c); uv.push(0.5 + d.dot(right) / (2 * r), 0.5 + d.dot(up) / (2 * r) + (sides === 10 ? 0.12 : 0));
    }
    geo.addGroup(start, pos.length / 3 - start, fi);
    mats.push(new THREE.MeshStandardMaterial({ map: numberTexture(labels[fi], style.body, style.ink), roughness: 0.32, metalness: 0.25 }));
    info.push({ n: f.n.clone(), up, label: labels[fi] });
  });
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, mats); mesh.castShadow = true;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 10), new THREE.LineBasicMaterial({ color: style.ink, transparent: true, opacity: 0.5 }));
  mesh.add(edges);
  return { mesh, info };
}
// the rotation that puts this face toward the camera, number upright
function restingOn(face) {
  const q = new THREE.Quaternion().setFromUnitVectors(face.n, new THREE.Vector3(0, 0, 1));
  const up = face.up.clone().applyQuaternion(q), roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.atan2(up.x, up.y));
  return roll.multiply(q);
}

let renderer, scene, camera, wrap, pop;
function setup() {
  if (renderer) return;
  wrap = document.createElement("div"); wrap.id = "diceStage";
  wrap.style.cssText = "position:fixed;inset:0;z-index:40;pointer-events:none;display:none;";
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true;
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  pop = document.createElement("div"); pop.id = "dicePop";
  wrap.append(renderer.domElement, pop); document.body.appendChild(wrap);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100); camera.position.set(0, 0, 9);
  scene.add(new THREE.HemisphereLight(0xfff2dd, 0x221510, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 4, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
  const rim = new THREE.PointLight(0xffb060, 20, 20); rim.position.set(3, -2, 4); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.35 })); floor.position.z = -1.2; floor.receiveShadow = true; scene.add(floor);
}
// a clack when it hits the table
let actx;
function clack(vol) {
  try { actx ||= new AudioContext(); const n = actx.sampleRate * 0.05, b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); f.type = "bandpass"; f.frequency.value = 2200 + Math.random() * 1200; f.Q.value = 3; g.gain.value = vol;
    s.buffer = b; s.connect(f).connect(g).connect(actx.destination); s.start(); } catch {}
}

const labelsFor = (sides, tens) => sides === 10 ? Array.from({ length: 10 }, (_, i) => tens ? String(i * 10).padStart(2, "0") : String(i)) : Array.from({ length: sides }, (_, i) => String(i + 1));
// show a roll that has already happened. result: the number. text: the line shown under it when it lands.
export function showRoll(sides, result, text = "", good = null) {
  setup();
  const W = innerWidth, H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  // which dice, showing which faces
  const dice = [];
  if (sides === 100) { const t = result % 100, tens = Math.floor(t / 10), ones = t % 10;
    dice.push({ sides: 10, labels: labelsFor(10, true), face: tens, style: STYLES[0] }, { sides: 10, labels: labelsFor(10, false), face: ones, style: STYLES[1] }); }
  else { const labels = labelsFor(sides); dice.push({ sides, labels, face: sides === 10 ? result % 10 : result - 1, style: STYLES[0] }); }
  const made = dice.map((d, i) => {
    const { mesh, info } = buildDie(d.sides, d.labels, d.style);
    const target = restingOn(info.find(f => f.label === d.labels[d.face]));
    const axis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const endX = dice.length > 1 ? (i ? 1.3 : -1.3) : 0;
    mesh.scale.setScalar(sides === 6 ? 0.8 : 0.95); scene.add(mesh);
    return { mesh, target, axis, endX, spins: 5 + Math.random() * 3, startX: -7 - i * 0.6, delay: i * 0.08 };
  });
  wrap.style.display = "block"; pop.className = ""; pop.innerHTML = "";
  const T = 1.9, t0 = performance.now(); let bounced = [0, 0, 0];
  return new Promise(res => {
    const frame = now => {
      const s = (now - t0) / 1000;
      for (const m of made) {
        const t = Math.min(1, Math.max(0, (s - m.delay) / T)), e = 1 - Math.pow(1 - t, 3);
        m.mesh.position.x = m.startX + (m.endX - m.startX) * e;
        const hop = Math.abs(Math.cos(t * Math.PI * 3.2)) * Math.pow(1 - t, 2) * 2.4; // bounces getting smaller
        m.mesh.position.y = -0.2 + hop * 0.55; m.mesh.position.z = hop * 0.5;
        const k = Math.floor(t * 3.2 + 0.5); if (k > bounced[0] && t < 0.9) { bounced[0] = k; clack(0.5 * (1 - t)); }
        const spin = new THREE.Quaternion().setFromAxisAngle(m.axis, m.spins * Math.PI * 2 * (1 - e));
        m.mesh.quaternion.copy(spin.multiply(m.target));
      }
      renderer.render(scene, camera);
      if (s < T + 0.15) requestAnimationFrame(frame);
      else {
        clack(0.25);
        pop.innerHTML = `<b>${result}</b>${text ? `<span>${text}</span>` : ""}`; pop.className = "show" + (good === true ? " good" : good === false ? " bad" : "");
        setTimeout(() => { wrap.style.display = "none"; for (const m of made) { scene.remove(m.mesh); m.mesh.geometry.dispose(); } res(); }, 2300);
      }
    };
    // a hidden tab doesn't animate: settle at once
    if (document.hidden) { for (const m of made) { m.mesh.position.set(m.endX, -0.2, 0); m.mesh.quaternion.copy(m.target); } renderer.render(scene, camera);
      pop.innerHTML = `<b>${result}</b>${text ? `<span>${text}</span>` : ""}`; pop.className = "show"; setTimeout(() => { wrap.style.display = "none"; made.forEach(m => scene.remove(m.mesh)); res(); }, 600); return; }
    requestAnimationFrame(frame);
  });
}
