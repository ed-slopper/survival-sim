// Island look: the sea (turquoise shallows, deep blue drop-off, Fresnel sky, sun glint, surf rolling up the sand),
// plants that sway in the trade wind, and seabirds wheeling over the beach.
// Everything is generated: no textures to download.
import * as THREE from "three";

export const WIND = { value: 0 }; // shared time uniform for the swaying plants

// Bend leaves in the wind: tips move most, each plant out of step with its neighbours (by world position).
export function addSway(mat, amount = 0.16) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = "uniform float uWind;\n" + sh.vertexShader.replace("#include <project_vertex>", `
      vec4 wp = modelMatrix * vec4(transformed, 1.0);
      float tip = clamp(position.y + 0.5, 0.0, 1.5);
      float ph = uWind * 1.3 + wp.x * 0.21 + wp.z * 0.17;
      float gust = 0.6 + 0.4 * sin(uWind * 0.23 + wp.x * 0.01);
      wp.xyz += vec3(sin(ph) + 0.5 * sin(ph * 2.3), 0.15 * sin(ph * 1.7), 0.6 * cos(ph * 0.9)) * ${amount.toFixed(3)} * tip * gust;
      vec4 mvPosition = viewMatrix * wp;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  mat.customProgramCacheKey = () => "sway" + amount;
  return mat;
}

// Bake the ground height around the island into a small texture, so the water knows how deep it is everywhere.
const SPAN = 1100, RES = 256, LO = -14, HI = 3;
function depthTexture(height) {
  const data = new Uint8Array(RES * RES);
  for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) {
    const x = (i / (RES - 1) - 0.5) * SPAN, z = (j / (RES - 1) - 0.5) * SPAN;
    data[j * RES + i] = Math.round(255 * Math.min(1, Math.max(0, (height(x, z) - LO) / (HI - LO))));
  }
  const t = new THREE.DataTexture(data, RES, RES, THREE.RedFormat, THREE.UnsignedByteType);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}

export function makeIslandSea(height) {
  const uniforms = {
    uTime: { value: 0 }, uLevel: { value: 0 }, uGround: { value: depthTexture(height) },
    uSky: { value: new THREE.Color(0xbfdcec) }, uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.2).normalize() }, uDay: { value: 1 },
    uFog: { value: new THREE.Color(0xbfdcec) }, uFogNear: { value: 40 }, uFogFar: { value: 250 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uTime, uLevel, uDay, uFogNear, uFogFar; uniform sampler2D uGround; uniform vec3 uSky, uSunDir, uFog; varying vec3 vW;
      float ground(vec2 p) { vec2 uv = p / ${SPAN.toFixed(1)} + 0.5; if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return ${LO.toFixed(1)};
        return ${LO.toFixed(1)} + texture2D(uGround, uv).r * ${(HI - LO).toFixed(1)}; }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float depth = uLevel - ground(vW.xz);
        if (depth < -0.02) discard;
        // small ripples: a few travelling sine waves bend the normal
        vec2 p = vW.xz; float t = uTime;
        vec2 g = vec2(cos(p.x * 0.9 + t * 1.6) * 0.5 + cos((p.x + p.y) * 1.7 + t * 2.3) * 0.3 + cos(p.x * 3.1 - p.y * 2.2 + t * 3.1) * 0.12,
                      cos(p.y * 0.8 + t * 1.3) * 0.5 + cos((p.x + p.y) * 1.7 + t * 2.3) * 0.3 + cos(p.y * 2.9 + p.x * 1.3 + t * 2.7) * 0.12);
        vec3 n = normalize(vec3(-g.x * 0.09, 1.0, -g.y * 0.09));
        vec3 eye = normalize(cameraPosition - vW);
        float dist = length(cameraPosition - vW);
        // colour by depth: clear turquoise over sand, deeper teal, then ocean blue past the drop-off
        vec3 shallow = vec3(0.38, 0.86, 0.80), mid = vec3(0.10, 0.58, 0.64), deep = vec3(0.05, 0.27, 0.46);
        vec3 body = mix(shallow, mid, smoothstep(0.0, 2.5, depth));
        body = mix(body, deep, smoothstep(2.5, 11.0, depth));
        float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
        vec3 col = mix(body, uSky * 1.05, fres * 0.85);
        // the sun glints off the ripples
        vec3 h = normalize(eye + uSunDir);
        col += vec3(1.0, 0.95, 0.85) * pow(max(dot(n, h), 0.0), 220.0) * 1.6 * uDay;
        // surf: a white rim where it meets the sand, and lines of foam rolling in toward the beach
        float edge = 1.0 - smoothstep(0.0, 0.18, depth);
        float wob = vnoise(p * 0.15 + vec2(t * 0.05, 0.0)) * 0.8 + vnoise(p * 0.6) * 0.35;
        float roll = fract(depth * 0.9 + t * 0.22 + wob);
        float lines = smoothstep(0.80, 0.93, roll) * (1.0 - smoothstep(0.93, 1.0, roll)) * (1.0 - smoothstep(0.2, 1.6, depth));
        float lace = smoothstep(0.45, 0.75, vnoise(p * 1.8 + t * 0.3)) * (1.0 - smoothstep(0.0, 0.6, depth));
        float foam = clamp(edge * 0.9 + lines * 0.85 + lace * 0.35, 0.0, 1.0);
        col = mix(col, vec3(0.97, 0.98, 0.97) * (0.55 + 0.45 * uDay), foam);
        // see the sand through clear shallow water; deep water is opaque
        float a = mix(0.32, 0.93, smoothstep(0.0, 3.0, depth)) + fres * 0.2;
        a = max(a, foam * 0.95);
        col = mix(col, uFog, smoothstep(uFogNear, uFogFar * 1.6, dist));
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }`,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), mat);
  sea.renderOrder = 1; sea.frustumCulled = false;
  return sea;
}

// Seabirds: thin white V shapes wheeling in loose circles above the shore, wings beating then gliding.
export function makeBirds(n = 7) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.18, -0.9, 0.15, -0.1, 0, 0, -0.18, 0, 0, 0.18, 0.9, 0.15, -0.1, 0, 0, -0.18], 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ color: 0xf4f4f0, side: THREE.DoubleSide, fog: true });
  const group = new THREE.Group(), birds = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo.clone(), mat); group.add(m);
    birds.push({ m, r: 14 + Math.random() * 26, h: 16 + Math.random() * 22, sp: (0.12 + Math.random() * 0.12) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 6.28,
      cx: (Math.random() - 0.5) * 60, cz: (Math.random() - 0.5) * 60, flap: 5 + Math.random() * 3 });
  }
  group.userData.step = (t, center, day) => {
    group.visible = day > 0.25;
    for (const b of birds) {
      const a = b.ph + t * b.sp, x = center.x + b.cx + Math.cos(a) * b.r, z = center.z + b.cz + Math.sin(a) * b.r;
      b.m.position.set(x, b.h + Math.sin(t * 0.3 + b.ph) * 2, z);
      b.m.rotation.set(0, -a + (b.sp > 0 ? 0 : Math.PI), (b.sp > 0 ? -0.25 : 0.25));
      const beat = Math.sin(t * 0.25 + b.ph) > 0.3 ? Math.sin(t * b.flap + b.ph) : 0.15; // flap, then glide
      const p = b.m.geometry.attributes.position; p.setY(1, 0.15 + beat * 0.45); p.setY(4, 0.15 + beat * 0.45); p.needsUpdate = true;
    }
  };
  return group;
}
