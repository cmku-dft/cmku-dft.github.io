'use strict';
// Shared helpers. Every script adds to the one global object, G.
const G = { t: 0, dt: 0 };
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const wrapA = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const hex = h => new THREE.Color(h);

// Repeatable random numbers, so each place always looks the same.
function rng(seed) {
  let s = seed >>> 0;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.pick = a => a[Math.floor(f() * a.length)];
  return f;
}
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

function hash2(x, y, s) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
// Smooth noise from -1 to 1.
function noise2(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10); fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * 2 - 1;
}
function fbm(x, y, oct = 4, s = 0) { let v = 0, a = .5, f = 1; for (let i = 0; i < oct; i++) { v += a * noise2(x * f, y * f, s + i * 17); a *= .5; f *= 2.03; } return v; }
function ridged(x, y, oct = 5, s = 0) { let v = 0, a = .5, f = 1, p = 1; for (let i = 0; i < oct; i++) { let n = 1 - Math.abs(noise2(x * f, y * f, s + i * 13)); n *= n; v += a * n * p; p = n; a *= .5; f *= 2.1; } return v; }

function makeCanvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); return [c, g]; }

// A canvas turned into a cut-out texture. See-through pixels get the average
// colour, so leaf edges don't turn dark at a distance.
function cutoutTex(c, srgb = true) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  r /= n || 1; g /= n || 1; b /= n || 1;
  const o = new Uint8Array(d.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = d[i + 3], k = a / 255;
    o[j] = lerp(r, d[i], k); o[j + 1] = lerp(g, d[i + 1], k); o[j + 2] = lerp(b, d[i + 2], k); o[j + 3] = a;
  }
  const t = new THREE.DataTexture(o, w, h, THREE.RGBAFormat);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
function canvasTex(c, repeat = false) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Join simple geometries into one, each with its own flat colour.
function tinted(geo, color, shade) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(color), p = g.attributes.position;
  for (let i = 0; i < n; i++) { const s = shade ? shade(p.getX(i), p.getY(i), p.getZ(i)) : 1; c[i * 3] = k.r * s; c[i * 3 + 1] = k.g * s; c[i * 3 + 2] = k.b * s; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  return g;
}
const joined = list => THREE.mergeGeometries(list, false);
const placed = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => {
  const m = new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? V3(...s) : V3(s, s, s));
  return geo.applyMatrix4(m);
};
// A tube through points, with its own radius at each point.
function tubeGeo(pts, radii, sides = 8, caps = true) {
  const pos = [], nor = [], uv = [], idx = [], n = pts.length, up = V3(), T = V3(), N = V3(1, 0, 0), B = V3();
  T.subVectors(pts[1], pts[0]).normalize(); if (Math.abs(T.x) > .9) N.set(0, 1, 0);
  for (let i = 0; i < n; i++) {
    T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
    B.crossVectors(T, N).normalize(); N.crossVectors(B, T).normalize();
    const r = Array.isArray(radii) ? radii[i] : typeof radii === 'function' ? radii(i / (n - 1)) : radii;
    for (let j = 0; j <= sides; j++) {
      const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a); up.set(0, 0, 0).addScaledVector(N, c).addScaledVector(B, s);
      pos.push(pts[i].x + up.x * r, pts[i].y + up.y * r, pts[i].z + up.z * r); nor.push(up.x, up.y, up.z); uv.push(j / sides, i / (n - 1));
      if (i < n - 1 && j < sides) { const a0 = i * (sides + 1) + j, b0 = a0 + sides + 1; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    }
  }
  if (caps) for (const e of [0, n - 1]) {
    const k = pos.length / 3; T.subVectors(pts[e ? n - 1 : 0], pts[e ? n - 2 : 1]).normalize();
    pos.push(pts[e].x, pts[e].y, pts[e].z); nor.push(T.x, T.y, T.z); uv.push(.5, .5);
    for (let j = 0; j < sides; j++) { const q = e * (sides + 1) + j; e ? idx.push(k, q, q + 1) : idx.push(k, q + 1, q); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
