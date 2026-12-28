'use strict';
// What you see of yourself: furry paws, whiskers, the paddle and the rod.
const PAW = G.paw = { rod: 0, charge: 0, cast: 0, reel: 0, bend: 0, bendX: 0, lift: 0, hold: 0 };

// ---- a soft body from rounded shapes, turned into a mesh -----------------------------------
const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
function capsule(p, a, b, r1, r2) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], h = clamp((px * x + py * y + pz * z) / (x * x + y * y + z * z)); return Math.hypot(px - x * h, py - y * h, pz - z * h) - lerp(r1, r2, h); }
function pawSdf(curl) {
  return p => {
    let d = capsule(p, [0, .024, .02], [0, .030, -.022], .046, .042); d = smin(d, capsule(p, [0, .018, .05], [0, .004, .30], .040, .053), .03); d = smin(d, capsule(p, [0, .004, .30], [0, -.02, .72], .053, .074), .04);
    for (let i = 0; i < 4; i++) { const u = i - 1.5, x = u * .0275, back = Math.abs(u) > 1 ? .012 : 0; const t = curl ? Math.min(capsule(p, [x * .9, .034, -.032 + back], [x * 1.08, .016, -.070 + back], .021, .0215), capsule(p, [x * 1.08, .016, -.070 + back], [x, -.024, -.054 + back], .0215, .016)) : capsule(p, [x * .9, .022, -.036 + back], [x * 1.12, .010, -.078 + back], .021, .023); d = smin(d, t, .0075); }
    return smin(d, capsule(p, [-.050, .012, .010], [-.052, -.012, -.02], .016, .013), .012);
  };
}
function meshFrom(sdf, min, max, step) { // surface nets
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / step) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), at = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[at(i, j, k)] = sdf([min[0] + i * step, min[1] + j * step, min[2] + k * step]);
  const V = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0; const e = (a, b, c1, d, e1, f) => { const p = F[at(i + a, j + b, k + c1)], q = F[at(i + d, j + e1, k + f)]; if ((p < 0) !== (q < 0)) { const t = p / (p - q); sx += a + (d - a) * t; sy += b + (e1 - b) * t; sz += c1 + (f - c1) * t; c++; } };
    e(0, 0, 0, 1, 0, 0); e(0, 1, 0, 1, 1, 0); e(0, 0, 1, 1, 0, 1); e(0, 1, 1, 1, 1, 1); e(0, 0, 0, 0, 1, 0); e(1, 0, 0, 1, 1, 0); e(0, 0, 1, 0, 1, 1); e(1, 0, 1, 1, 1, 1); e(0, 0, 0, 0, 0, 1); e(1, 0, 0, 1, 0, 1); e(0, 1, 0, 0, 1, 1); e(1, 1, 0, 1, 1, 1);
    if (c) { V[at(i, j, k)] = pos.length / 3; pos.push(min[0] + (i + sx / c) * step, min[1] + (j + sy / c) * step, min[2] + (k + sz / c) * step); }
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = F[at(i, j, k)] < 0, q = (v0, v1, v2, v3, f) => { if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) return; f ? idx.push(v0, v1, v2, v0, v2, v3) : idx.push(v0, v2, v1, v0, v3, v2); };
    if (a !== (F[at(i + 1, j, k)] < 0)) q(V[at(i, j - 1, k - 1)], V[at(i, j, k - 1)], V[at(i, j, k)], V[at(i, j - 1, k)], a);
    if (a !== (F[at(i, j + 1, k)] < 0)) q(V[at(i - 1, j, k - 1)], V[at(i - 1, j, k)], V[at(i, j, k)], V[at(i, j, k - 1)], a);
    if (a !== (F[at(i, j, k + 1)] < 0)) q(V[at(i - 1, j - 1, k)], V[at(i, j - 1, k)], V[at(i, j, k)], V[at(i - 1, j, k)], a);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const nor = [], E = step * .5; for (let i = 0; i < pos.length; i += 3) { const p = [pos[i], pos[i + 1], pos[i + 2]], v = V3(sdf([p[0] + E, p[1], p[2]]) - sdf([p[0] - E, p[1], p[2]]), sdf([p[0], p[1] + E, p[2]]) - sdf([p[0], p[1] - E, p[2]]), sdf([p[0], p[1], p[2] + E]) - sdf([p[0], p[1], p[2] - E])).normalize(); nor.push(v.x, v.y, v.z); }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
function furColor(cat, side) { // colour of the coat at a point on the foreleg
  const F = hex(cat.fur), D = hex(cat.dark), L = hex(cat.light), c = hex('#fff');
  return (x, y, z) => {
    const n = noise2(x * 30 + side * 9, z * 14 + y * 12, 4), n2 = noise2(x * 70, z * 60 + y * 50, 9); c.copy(F);
    if (cat.pattern === 'half') { if (side > 0) c.copy(D).multiplyScalar(1.35); c.lerp(L, .35 * sstep(.02, -.05, z)); }
    if (cat.pattern === 'patch') { c.lerp(D, sstep(.12, .3, noise2(x * 11 + side * 3.3, z * 7 + y * 9, 12)) * .95); }
    if (cat.pattern === 'back') { c.lerp(D, sstep(.012, .034, y + .15 * Math.min(0, .1 - z) + n * .01) * sstep(.02, .10, z)); }
    if (cat.pattern === 'mane') { c.lerp(L, sstep(.20, .34, z + n * .05)); }
    if (cat.pattern === 'stripes') { c.lerp(D, sstep(.45, .75, Math.sin(z * 58 + n * 1.6 + y * 14)) * sstep(.02, .07, z) * (y > -.045 ? 1 : .4)); }
    c.multiplyScalar(.92 + .16 * n2); c.lerp(L, .25 * sstep(0, -.05, y)); return c;
  };
}
const SHELLS = 15;
function furMaterial(o = {}) {
  return dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .5 }), {
    key: 'fur' + (o.k || ''), noFog: true, uniforms: { uLen: { value: o.len || .017 }, uDen: { value: o.den || 470 }, uArm: o.arm || { value: 1 } }, vertHead: 'attribute float aSh; varying float vSh; varying vec3 vB; uniform float uLen,uArm;',
    vert: 'vSh=aSh; vB=position; float ln=uLen*(.55+.9*smoothstep(-.06,.12,position.z)); vec3 nn=normalize(normal); transformed+=nn*ln*aSh+vec3(.0,-.25,-.85)*ln*aSh*aSh*.75*(1.-abs(nn.z)*.8)+vec3(sin(uTime*1.7+position.z*20.),0.,cos(uTime*1.3+position.x*20.))*.0006*aSh*uWind; if(transformed.z>.10) transformed.z=.10+(transformed.z-.10)*uArm;',
    fragHead: 'varying float vSh; varying vec3 vB; uniform float uDen; float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }',
    color: 'if(vSh>.001){ vec3 g=vB*uDen; vec3 id=floor(g); float hh=h31(id); vec3 f=fract(g)-.5; float cl=h31(floor(vB*uDen*.16)+7.); float mxh=.35+.65*hh*(.7+.5*cl); if(vSh>mxh||length(f.xy+f.zz*.5)>.72*(1.-vSh/mxh*.72)) discard; diffuseColor.rgb*=.86+.3*hh; } diffuseColor.rgb*=mix(.36,1.12,pow(vSh,.75));',
    light: 'float rm=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),2.5); outgoingLight+=diffuseColor.rgb*(uAmb*.35+uSunCol*.16)*rm*vSh;'
  });
}
function furMesh(geo, mat) { const g = geo.clone(); g.setAttribute('aSh', new THREE.InstancedBufferAttribute(new Float32Array(SHELLS).map((_, i) => i / (SHELLS - 1)), 1)); const m = new THREE.InstancedMesh(g, mat, SHELLS), I = new THREE.Matrix4(); for (let i = 0; i < SHELLS; i++) m.setMatrixAt(i, I); m.frustumCulled = false; m.receiveShadow = true; m.layers.set(LAYER.NOREFLECT); return m; }
const colorize = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = fn(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };

function buildPaws() {
  const B = BOAT.group; PAW.geoCurl = meshFrom(pawSdf(true), [-.12, -.13, -.115], [.12, .1, .74], .0078); PAW.geoFlat = meshFrom(pawSdf(false), [-.12, -.13, -.12], [.12, .1, .42], .009);
  PAW.mat = furMaterial(); PAW.arm = [-1, 1].map(s => { const g = new THREE.Group(), u = { value: 1 }, mt = furMaterial({ arm: u }), m = furMesh(PAW.geoCurl, mt); mt.side = THREE.DoubleSide; g.userData.u = u; g.add(m); g.userData.m = m; m.scale.set(s > 0 ? -.88 : .88, .88, .88); B.add(g); return g; });
  PAW.mat.side = THREE.DoubleSide;
  PAW.feet = [-1, 1].map(s => { const m = furMesh(PAW.geoFlat, PAW.mat); m.scale.set(1.25, 1.15, 1.15); m.position.set(s * .20, -.035, .60); m.rotation.set(-.16, -s * .16, 0); B.add(m); return m; });
  buildPaddle(B); buildRod(B); buildWhiskers();
}
function dressPaws(cat) { PAW.arm.forEach((g, i) => { const geo = g.userData.m.geometry, side = i ? 1 : -1; colorize(geo, furColor(cat, side)); }); PAW.feet.forEach((m, i) => colorize(m.geometry, furColor(cat, i ? 1 : -1))); PAW.whisk.forEach(w => w.material.color.set(cat.id === 'squirrelstripe' || cat.id === 'haretail' ? '#d8d4d0' : '#fff')); }

function buildWhiskers() { // at the edge of your sight; they tremble when fish are near
  PAW.whisk = []; const m = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .34, depthTest: false, depthWrite: false });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = [], a = -.30 + i * .19; for (let k = 0; k <= 12; k++) { const t = k / 12; p.push(V3(s * t * .15, t * .15 * Math.sin(a) - .045 * t * t, -.05 * t * (1 - t * .3))); } const g = tubeGeo(p, t => .00034 * (1.08 - t), 4, false), w = new THREE.Mesh(g, m.clone()); w.renderOrder = 60; w.layers.set(LAYER.CLEAR); w.frustumCulled = false; w.userData = { s, i, a }; G.cam.add(w); PAW.whisk.push(w); }
}
function updateWhiskers(dt) {
  const sense = PAW.sense = damp(PAW.sense || 0, G.sense || 0, 3, dt), H = Math.tan(G.cam.fov * Math.PI / 360) * .2, W = H * G.cam.aspect; PAW.tw = (PAW.tw || 0) + dt * (8 + sense * 40);
  for (const w of PAW.whisk) { const { s, i } = w.userData, wide = Math.min(W, H * 1.9); w.position.set(s * (wide * .60 + i * .002), -H * .93 + i * .010, -.2); w.rotation.z = s * (Math.sin(PAW.tw + i * 1.3 + s) * .055 * sense * sense + Math.sin(G.t * .6 + i) * .012); w.rotation.y = s * .22; w.material.opacity = (.20 + .5 * sense) * (G.hideHands ? 0 : 1) * (.35 + .65 * clamp(G.day + .3)); }
}

function buildPaddle(B) {
  const g = PAW.paddle = new THREE.Group(), parts = []; const L = PAW.padL = 1.62; // from the top grip (0) down to the blade tip (-L)
  parts.push(tinted(tubeGeo([V3(0, 0, 0), V3(0, -L * .5, 0), V3(0, -L * .76, 0)], .0165, 8), '#b07f4c')); parts.push(tinted(placed(new THREE.CapsuleGeometry(.0185, .085, 4, 8), 0, .004, 0, 0, 0, Math.PI / 2), '#8a5a30'));
  const s = new THREE.Shape(); s.moveTo(-.017, 0); s.bezierCurveTo(-.03, -.08, -.082, -.10, -.084, -.24); s.bezierCurveTo(-.086, -.40, -.05, -.45, 0, -.452); s.bezierCurveTo(.05, -.45, .086, -.40, .084, -.24); s.bezierCurveTo(.082, -.10, .03, -.08, .017, 0); const b = new THREE.ExtrudeGeometry(s, { depth: .010, bevelEnabled: true, bevelSize: .004, bevelThickness: .005, bevelSegments: 2, curveSegments: 10 }); parts.push(tinted(placed(b, 0, -L + .452, -.005), '#a8743f', (x, y) => .82 + .25 * clamp((y + L) * 1.4) * (1 + .1 * Math.sin(x * 260)))); parts.push(tinted(placed(new THREE.BoxGeometry(.15, .018, .021), 0, -L + .09, 0), '#c8452e'));
  const m = new THREE.Mesh(joined(parts), dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 }), { key: 'padl', noFog: true, color: 'diffuseColor.rgb*=.75+.5*texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y*.2)*1.7).g;' })); m.castShadow = true; m.layers.set(LAYER.NOREFLECT); g.add(m); B.add(g);
}

function buildRod(B) {
  const g = PAW.rodG = new THREE.Group(), parts = [], add = (geo, c, sh) => parts.push(tinted(geo, c, sh)); // the rod points along -z; the paw holds it at the origin
  add(placed(tubeGeo([V3(0, 0, .26), V3(0, 0, .05), V3(0, 0, -.02)], [.0165, .0135, .013], 10), 0, 0, 0), '#c99f6c', (x, y, z) => .75 + .35 * hash2(Math.round(x * 500), Math.round(z * 300), 1)); add(placed(tubeGeo([V3(0, 0, -.02), V3(0, 0, -.13)], .012, 10), 0, 0, 0), '#2a2c30'); add(tubeGeo([V3(0, 0, -.13), V3(0, 0, -.30)], [.0145, .009], 10), '#c99f6c', (x, y, z) => .8 + .3 * hash2(Math.round(x * 500), Math.round(z * 300), 2)); add(placed(new THREE.CylinderGeometry(.018, .018, .02, 12), 0, 0, .262, Math.PI / 2), '#1c1d20');
  add(placed(new THREE.BoxGeometry(.008, .062, .018), 0, -.042, -.075), '#3a4048'); add(placed(new THREE.SphereGeometry(.026, 12, 10), 0, -.082, -.068, 0, 0, 0, [.75, 1, 1.15]), '#46505c'); // reel
  const mat = (o = {}) => dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .15, ...o }), { key: 'rod', noFog: true }); const m = new THREE.Mesh(joined(parts), mat()); g.add(m);
  const sp = PAW.spool = new THREE.Group(), sq = []; sq.push(tinted(placed(new THREE.CylinderGeometry(.024, .024, .034, 16), 0, 0, 0, Math.PI / 2), '#e9e4d2')); sq.push(tinted(placed(new THREE.CylinderGeometry(.030, .030, .006, 18), 0, 0, -.02, Math.PI / 2), '#c9a24a')); sq.push(tinted(placed(new THREE.TorusGeometry(.034, .0022, 6, 18, 3.4), 0, 0, -.006, .3), '#d8dde2')); sq.push(tinted(placed(new THREE.CylinderGeometry(.033, .030, .02, 18), 0, 0, .022, Math.PI / 2), '#59626e')); sp.add(new THREE.Mesh(joined(sq), mat({ metalness: .35 }))); sp.position.set(0, -.082, -.122); g.add(sp);
  const cr = PAW.crank = new THREE.Group(), cq = []; cq.push(tinted(placed(new THREE.CylinderGeometry(.005, .005, .045, 8), -.022, 0, 0, 0, 0, Math.PI / 2), '#aab2ba')); cq.push(tinted(placed(new THREE.BoxGeometry(.006, .058, .010), -.045, -.026, 0), '#aab2ba')); cq.push(tinted(placed(new THREE.CapsuleGeometry(.010, .022, 4, 8), -.064, -.052, 0, 0, 0, Math.PI / 2), '#22252a')); cr.add(new THREE.Mesh(joined(cq), mat({ metalness: .35 }))); cr.position.set(-.018, -.082, -.066); g.add(cr);
  // the blank bends, so its points are worked out every frame
  const N = PAW.rodN = 22, S = 6, pos = new Float32Array(N * (S + 1) * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), idx = []; for (let i = 0; i < N; i++) for (let j = 0; j <= S; j++) { const wrap = [4, 8, 12, 15, 18, 20].includes(i), c = hex(wrap ? '#c23a2a' : '#1f3f4c').multiplyScalar(wrap ? 1 : .9), k = (i * (S + 1) + j) * 3; col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; if (i < N - 1 && j < S) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3)); bg.setIndex(idx); PAW.blank = new THREE.Mesh(bg, mat({ roughness: .25 })); PAW.blank.frustumCulled = false; g.add(PAW.blank);
  PAW.guides = [4, 8, 12, 15, 18, 21].map((i, k) => { const t = new THREE.Mesh(tinted(new THREE.TorusGeometry(.014 - k * .0017, .0014, 5, 12), '#cfd6dc'), mat({ metalness: .5 })); t.userData.i = i; g.add(t); return t; });
  g.traverse(o => { o.layers.set(LAYER.NOREFLECT); o.castShadow = true; }); B.add(g); PAW.tip = V3(); PAW.pts = Array.from({ length: N }, () => V3()); bendRod(0, 0);
}
const ROD_L = 2.15;
function bendRod(up, side) { // up: how far the tip is pulled down, side: how far sideways
  const N = PAW.rodN, P = PAW.pts, S = 6, pos = PAW.blank.geometry.attributes.position, nor = PAW.blank.geometry.attributes.normal, b = Math.hypot(up, side), a = Math.atan2(side, up); let x = 0, y = 0, z = -.30; const ds = ROD_L / (N - 1), dir = V3();
  for (let i = 0; i < N; i++) { P[i].set(x, y, z); const k = i / (N - 1), th = b * Math.pow(k, 1.7) * 1.55; dir.set(Math.sin(a) * Math.sin(th), -Math.cos(a) * Math.sin(th), -Math.cos(th)); x += dir.x * ds; y += dir.y * ds; z += dir.z * ds; }
  for (let i = 0; i < N; i++) { const T = dir.subVectors(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(), U1 = V3(0, 1, 0).addScaledVector(T, -T.y).normalize(), R1 = V3().crossVectors(T, U1), r = lerp(.0075, .0016, Math.pow(i / (N - 1), .8)) * ([4, 8, 12, 15, 18, 20].includes(i) ? 1.25 : 1); for (let j = 0; j <= S; j++) { const q = j / S * TAU, c = Math.cos(q), s = Math.sin(q), k = i * (S + 1) + j, nx = R1.x * c + U1.x * s, ny = R1.y * c + U1.y * s, nz = R1.z * c + U1.z * s; pos.setXYZ(k, P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r); nor.setXYZ(k, nx, ny, nz); } }
  pos.needsUpdate = nor.needsUpdate = true;
  for (const t of PAW.guides) { const i = t.userData.i; t.position.copy(P[i]); t.position.y -= .017; }
  PAW.tip.copy(P[N - 1]);
}

// Put a paw at a point, with the leg coming from the shoulder. axis: what the paw holds.
const _x = V3(), _y = V3(), _z = V3(), _mm = new THREE.Matrix4();
function setArm(i, at, shoulder, axis, roll = 0) {
  const g = PAW.arm[i]; g.userData.u.value = clamp((shoulder.distanceTo(at) / .88 - .05) / .62, 1, 3); _z.subVectors(shoulder, at).normalize(); _x.copy(axis).addScaledVector(_z, -axis.dot(_z)); if (_x.lengthSq() < .01) _x.set(1, 0, 0); _x.normalize(); if (_x.x < 0) _x.negate(); _y.crossVectors(_z, _x).normalize(); if (_y.y < -.2) { _y.negate(); _x.negate(); } _mm.makeBasis(_x, _y, _z); g.quaternion.setFromRotationMatrix(_mm); if (roll) g.rotateZ(roll); g.position.copy(at).addScaledVector(_y, .010);
}
const PP = { top: V3(), tip: V3(), a: V3(), b: V3() };
function paddlePose(out) { // where the paddle is, in the boat
  const B = BOAT, ph = B.stroke % 1, s = clamp(B.side, -1, 1), sg = s < 0 ? -1 : 1, as = Math.abs(s), r = B.row;
  const inW = sstep(.02, .10, ph) * (1 - sstep(.50, .60, ph)), k = ph < .55 ? sstep(.03, .55, ph) : 1 - sstep(.55, 1, ph); // k: 0 in front, 1 behind
  out.tip.set(sg * lerp(.25, lerp(.92, 1.08, k * (1 - inW)), as), lerp(.34, -.40, inW) + (1 - as) * .35, lerp(-.42, .62, k));
  out.top.set(sg * lerp(.0, lerp(.30, .22, k), as), lerp(.70, .60, k) + .05 * (1 - inW), lerp(-.06, .16, k));
  // at rest: across the boat, on the two rims
  const q = 1 - sstep(.0, 1, r); if (q > 0) { out.tip.lerp(PP.a.set(1.05, .50, -.02), q); out.top.lerp(PP.b.set(-.46, .47, .10), q); }
  return out;
}
function paddleTipWorld() { paddlePose(PP); const d = V3().subVectors(PP.tip, PP.top).normalize(); return BOAT.group.localToWorld(PP.top.clone().addScaledVector(d, PAW.padL * .9)); }

function updatePaws(dt) {
  if (G.dive && G.dive.on) { for (const m of PAW.feet) m.visible = false; updateWhiskers(dt); return; }
  const f = G.fishing, use = f && f.useRod ? 1 : 0; PAW.rod = damp(PAW.rod, use, 7, dt); const kr = sstep(0, 1, PAW.rod), km = G.motor ? sstep(0, 1, G.motor.hold) : 0, ks = Math.max(kr, km), look = G.look, by = PAW.by = damp(PAW.by || 0, clamp(look.yaw, -1.9, 1.9), 9, dt), bp = PAW.bp = damp(PAW.bp || 0, clamp(look.pitch, -.6, .5), 9, dt);
  const rot = v => v.applyAxisAngle(V3(0, 1, 0), by), sh = i => rot(V3(i ? .26 : -.26, -.80, .02)).add(EYE);
  // paddle
  paddlePose(PP); const pd = PAW.paddle, stowP = PP.a.set(-.40, .245, .75), dirP = V3().subVectors(PP.tip, PP.top).normalize(), stowD = V3(-.03, .02, -1).normalize(); const top = PP.top.clone().lerp(stowP, ks), dir = dirP.clone().lerp(stowD, ks).normalize();
  pd.position.copy(top); pd.quaternion.setFromUnitVectors(V3(0, -1, 0), dir); const face = lerp(.15, 1.35, 1 - BOAT.row) * (1 - ks); pd.rotateY(Math.PI / 2 * 0 + face * BOAT.side); if (BOAT.row > .5) pd.rotateY(0);
  // rod: held low on the right, or lying along the side of the boat
  const wob = Math.sin(G.t * 1.3) * .006, rg = PAW.rodG; const back = PAW.charge * .95 - PAW.cast * .62, por = G.portrait ? .10 : 0;
  const zf = lerp(1, Math.tan(G.cam.fov * Math.PI / 360) / Math.tan((G.portrait ? 80 : 62) * Math.PI / 360), .85);
  const at = rot(V3((.21 - por) * zf + PAW.steer * .10, -.265 * zf + PAW.lift * .10 + wob + back * .10 + por * .3, -.50 + back * .18)).add(EYE), stowR = V3(.44, .30, .55);
  const pit = .30 + PAW.lift * .42 + back * 1.25 + bp * .35 + (f && f.wait ? -.10 : 0), yaw = by + .10 - PAW.steer * .75 + (1 - PAW.charge) * 0;
  const q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(pit, yaw, 0, 'YXZ')), q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.085, .05, 0, 'YXZ')); rg.position.copy(stowR).lerp(at, kr); rg.quaternion.copy(q2).slerp(q1, kr);
  PAW.steer = damp(PAW.steer || 0, (f && f.steer) || 0, 6, dt); PAW.cast = damp(PAW.cast, 0, 3.4, dt); PAW.lift = damp(PAW.lift, (f && f.lift) || 0, 5, dt);
  PAW.reelA = (PAW.reelA || 0) + (PAW.reelV || 0) * dt; PAW.crank.rotation.x = -PAW.reelA; PAW.spool.rotation.z = -PAW.reelA * 2.4;
  // bend toward the pull of the line
  let bu = .015 + PAW.charge * -.05 + PAW.cast * -.28 * Math.sin(G.t * 26) * PAW.cast, bs = 0; if (f && f.pull > 0 && f.end) { rg.updateMatrixWorld(true); const d = rg.worldToLocal(f.end.clone()).normalize(); bu += clamp(-d.y * 1.3 + .25, -.4, 1.5) * f.pull; bs += clamp(d.x * 1.2, -1.2, 1.2) * f.pull; if (d.z > 0) bu += .25 * f.pull; }
  PAW.bu = damp(PAW.bu || 0, bu, 12, dt); PAW.bs = damp(PAW.bs || 0, bs, 12, dt); bendRod(PAW.bu + (f && f.shake ? Math.sin(G.t * 47) * .035 * f.shake : 0), PAW.bs);
  rg.updateMatrixWorld(true); PAW.tipW = rg.localToWorld(PAW.tip.clone());
  // paws
  const B = BOAT.group, L = v => B.worldToLocal(rg.localToWorld(v)); const padTop = PP.top.clone(), padLow = PP.top.clone().addScaledVector(dirP, lerp(.92, .78, BOAT.row)); let sR, sL; const right = BOAT.side > 0 || BOAT.row < .3;
  sR = (right ? padLow : padTop).clone(); sL = (right ? padTop : padLow).clone(); if (km > .001) { const g = G.motor.group; sR.lerp(V3(.255, .175, -.56).applyAxisAngle(V3(0, 1, 0), g.rotation.y).add(g.position), km); sL.lerp(V3(-.545, .445 + Math.sin(G.t * 1.1) * .004, .32), km); }
  const rR = L(V3(0, .004, -.02)), rL = L(V3(-.082, -.082 - Math.cos(PAW.reelA) * .052, -.066 + Math.sin(-PAW.reelA) * .052)), rAx = V3(0, 0, -1).applyQuaternion(rg.quaternion);
  const h = PAW.hold; const hR = sR.clone().lerp(rR, kr), hL = sL.clone().lerp(rL, kr); if (h > .001 && f && f.heldL) { hL.lerp(f.heldL.clone().add(rot(V3(-.03, -.085, .015))), h); }
  setArm(1, hR, sh(1).add(V3(.10 * kr, -.05 * kr, 0)), dirP.clone().lerp(V3(1, 0, .2), km).lerp(rAx, kr).normalize(), .15 * kr); setArm(0, hL, sh(0), dirP.clone().negate().lerp(V3(.9, .1, -.4), km).lerp(V3(1, 0, 0).applyAxisAngle(V3(0, 1, 0), by), Math.max(kr, h)).normalize(), h * .3);
  for (const g of PAW.arm) g.visible = !G.hideHands; for (const m of PAW.feet) m.visible = look.pitch < -.22; updateWhiskers(dt);
}
