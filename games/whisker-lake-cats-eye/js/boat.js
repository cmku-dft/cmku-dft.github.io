'use strict';
// The rowing boat: its shape, what is inside it, and how it moves.
const HULL = { L: 4.4, B: .70 };
HULL.hw = t => HULL.B * (t >= 0 ? Math.pow(Math.max(0, 1 - Math.pow(t, 2.5)), .78) : 1 - .30 * Math.pow(-t, 2.2));
HULL.sheer = t => .36 + .25 * Math.pow(Math.max(t, 0), 2.3) + .09 * Math.pow(Math.max(-t, 0), 2);
HULL.keel = t => -.17 + .36 * Math.pow(Math.max(t - .45, 0) / .55, 2.2) + .10 * Math.pow(Math.max(-t - .4, 0) / .6, 2);
HULL.sec = v => Math.pow(Math.max(0, 1 - Math.pow(1 - v, 2.3)), .72) * (.94 + .06 * v);
G.HULL_GLSL = `
float hHw(float t){ return ${HULL.B.toFixed(3)}*(t>=0.?pow(max(0.,1.-pow(max(t,0.),2.5)),.78):1.-.30*pow(max(-t,0.),2.2)); }
float hullX(float z){ float t=clamp(-z/${(HULL.L / 2).toFixed(3)},-1.,1.); return hHw(t)*.83; }
bool inHull(vec3 p){ float t=-p.z/${(HULL.L / 2).toFixed(3)}; if(abs(t)>.995) return false; float k=-.17+.36*pow(max(t-.45,0.)/.55,2.2)+.10*pow(max(-t-.4,0.)/.6,2.); float s=.36+.25*pow(max(t,0.),2.3)+.09*pow(max(-t,0.),2.); float v=clamp((p.y-k)/(s-k),0.,1.); if(p.y<k) return false; return abs(p.x)<hHw(t)*pow(max(0.,1.-pow(1.-v,2.3)),.72)*(.94+.06*v)-.012; }`;

const EYE = V3(0, 1.0, 1.02);
const BOAT = G.boat = { pos: V3(), vel: V3(), yaw: 0, yawV: 0, speed: 0, group: new THREE.Group(), pitch: 0, roll: 0, y: 0, stroke: 0, side: 1, sideTo: 1, row: 0, inF: 0, inT: 0, tilt: 0 };

function texWood(a, b, planks) {
  const [c, g] = makeCanvas(512, 512), r = rng(planks + 2); g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.strokeStyle = i % 3 ? b : '#e0b98a'; g.globalAlpha = r.range(.04, .2); g.lineWidth = r.range(.5, 2.6); const y = r() * 512; let x = r() * 400 - 60; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r.range(30, 60); g.lineTo(x, y + r.range(-2.2, 2.2)); } g.stroke(); }
  for (let i = 0; i < 12; i++) { const x = r() * 512, y = r() * 512; for (let k = 6; k > 0; k--) { g.globalAlpha = .13; g.strokeStyle = b; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, k * 5, k * 2, 0, 0, TAU); g.stroke(); } }
  g.globalAlpha = 1; return canvasTex(c, true);
}

function buildBoat() {
  const grp = BOAT.group, wood = texWood('#9a6b3f', '#4a2d16', 1), dark = texWood('#6f4a2b', '#2f1c0e', 2);
  const mat = (map, rough = .55, extra = {}) => dress(new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0, vertexColors: true, envMapIntensity: .8, ...extra }), { key: 'boat', noFog: true, color: 'diffuseColor.rgb*=.82+.36*texture2D(uNoise,vMapUv*.7).r;' });
  const add = (geo, m, shadow = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = true; o.layers.set(LAYER.NOREFLECT); grp.add(o); return o; };
  const zt = t => -t * HULL.L / 2, NT = 40, NP = 7;
  // planks, each one overlapping the next
  const strake = inside => { const pos = [], uv = [], col = [], idx = []; for (const sd of [-1, 1]) for (let p = 0; p < NP; p++) { const base = pos.length / 3; for (let i = 0; i <= NT; i++) { const t = -1 + 2 * i / NT * .998, k = HULL.keel(t), s = HULL.sheer(t), w = HULL.hw(t); for (const e of [0, .06, 1]) { const v = (p + e) / NP, lap = inside ? -.022 - (e ? 0 : .006) : .013 * (1 - e) * (e ? 1 : .3); pos.push(sd * Math.max(0, w * HULL.sec(v) + lap), k + (s - k) * v, zt(t)); uv.push(i / NT * 2 + p * .37, (p * .27 + e * .13) + (sd > 0 ? .5 : 0)); const c = (inside ? .82 : 1) * (e === 0 ? .42 : e < .5 ? .85 : 1) * (.85 + .3 * hash2(p, sd + 3, 1)); col.push(c, c, c); } } for (let i = 0; i < NT; i++) for (let e = 0; e < 2; e++) { const a = base + i * 3 + e, b = a + 3; ((sd > 0) !== inside) ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const hullM = mat(wood, .5); hullM.side = THREE.DoubleSide; add(strake(false), hullM); const inM = mat(wood, .62); inM.side = THREE.DoubleSide; add(strake(true), inM);
  const D = [], W = []; // dark wood parts, light wood parts
  const box = (list, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, sh = 1) => { const g = new THREE.BoxGeometry(w, h, d, 1, 1, 1), u = g.attributes.uv, off = hash2(Math.round(x * 90), Math.round(z * 90), 3); for (let i = 0; i < u.count; i++) u.setXY(i, off + u.getX(i) * Math.max(w, d) * .5, off * 2 + u.getY(i) * .12); list.push(tinted(placed(g, x, y, z, rx, ry, rz), '#fff', () => sh)); };
  const gun = sd => { const p = []; for (let i = 0; i <= 44; i++) { const t = -1 + 2 * i / 44 * .995; p.push(V3(sd * (HULL.hw(t) + .004), HULL.sheer(t) + .012, zt(t))); } return p; };
  for (const sd of [-1, 1]) { const g = tubeGeo(gun(sd), .031, 8); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 3, u.getX(i) * .12 + .3); D.push(tinted(g, '#fff')); const q = gun(sd).map(v => V3(v.x - sd * .045, v.y - .035, v.z)); const g2 = tubeGeo(q, .018, 6); D.push(tinted(g2, '#fff', () => .8)); }
  for (let i = 0; i < 11; i++) { const t = -.86 + i * .165; if (t > .84) break; const k = HULL.keel(t), s = HULL.sheer(t), w = HULL.hw(t); for (const sd of [-1, 1]) { const p = []; for (let j = 0; j <= 9; j++) { const v = .02 + j / 9 * .95; p.push(V3(sd * (w * HULL.sec(v) - .036), k + (s - k) * v + .012, zt(t))); } D.push(tinted(tubeGeo(p, .0155, 5), '#fff', () => .9)); } } // ribs
  for (let i = -3; i <= 3; i++) box(W, .125, .022, 2.9, i * .137, -.075, -.05, 0, 0, 0, .72 + .2 * hash2(i, 5, 5)); // floor boards
  for (const z of [-1.0, .05]) { const t = -z / (HULL.L / 2), w = HULL.hw(t) * .97; box(W, w * 2, .036, .25, 0, .20, z, 0, 0, 0, 1); box(D, w * 1.9, .05, .03, 0, .165, z - .1, 0, 0, 0, .7); }
  box(W, HULL.hw(-.5) * 1.92, .036, .34, 0, .20, 1.16); // your seat
  const tr = HULL.hw(-1); for (let i = 0; i < 4; i++) box(W, tr * 2 * HULL.sec((i + .6) / 4) - .01, .128, .04, 0, -.02 + i * .12, 2.18, 0, 0, 0, .8 + i * .05); // stern board
  { const s = new THREE.Shape(); s.moveTo(0, .02); s.lineTo(.27, -.52); s.quadraticCurveTo(0, -.40, -.27, -.52); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false }); g.rotateX(-Math.PI / 2 + .12); g.scale(1, 1, 1); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * .8, u.getX(i) * .5); D.push(tinted(placed(g, 0, HULL.sheer(1) - .03, zt(1) + .04), '#fff')); } // bow plate
  { const p = []; for (let i = 0; i <= 8; i++) { const k = i / 8; p.push(V3(0, lerp(-.02, HULL.sheer(1) + .10, k), zt(.985) - .02 - .05 * k)); } D.push(tinted(tubeGeo(p, .034, 7), '#fff')); } // stem post
  add(joined(D), mat(dark, .5)); add(joined(W), mat(wood, .6));
  // things in the boat
  const M = (c, o = {}) => dress(new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o }), { key: 'prop' + (o.vertexColors ? 'v' : ''), noFog: true });
  const props = []; const pr = (g, c, sh) => props.push(tinted(g, c, sh));
  pr(placed(new THREE.BoxGeometry(.34, .15, .2), .24, .015, -.42, 0, .22, 0), '#3f6a5a'); pr(placed(new THREE.BoxGeometry(.35, .045, .21), .24, .11, -.42, 0, .22, 0), '#4d8170'); pr(placed(new THREE.BoxGeometry(.05, .035, .012), .218, .095, -.315, 0, .22, 0), '#d9b45a'); pr(placed(new THREE.TorusGeometry(.05, .008, 6, 12, Math.PI), .24, .13, -.42, 0, .22, 0), '#d9b45a'); // tackle box
  { const g = new THREE.CylinderGeometry(.125, .1, .2, 18, 1, true); pr(placed(g, -.28, .035, -.40), '#a7b0b5', (x, y) => .8 + y); pr(placed(new THREE.TorusGeometry(.125, .008, 6, 20), -.28, .135, -.40, Math.PI / 2), '#c9d0d4'); pr(placed(new THREE.CircleGeometry(.113, 18), -.28, .09, -.40, -Math.PI / 2), '#2f6470'); pr(placed(new THREE.TorusGeometry(.122, .005, 5, 16, Math.PI), -.28, .135, -.40, .5, 0, 0), '#8a9296'); } // bucket
  { const p = []; for (let i = 0; i < 130; i++) { const a = i * .42, q = .135 - (i % 45) * .0014; p.push(V3(Math.cos(a) * q, -.045 + i * .00042 + .006 * Math.sin(i * 1.7), Math.sin(a) * q)); } pr(placed(tubeGeo(p, .0105, 5), .03, 0, -1.38), '#c9b083', (x, y, z) => .75 + .3 * hash2(Math.round(x * 300), Math.round(z * 300), 1)); } // rope
  { pr(placed(new THREE.CylinderGeometry(.055, .055, .055, 16), -.14, .247, .04), '#b8c0c4'); pr(placed(new THREE.CircleGeometry(.05, 14), -.14, .2755, .04, -Math.PI / 2), '#5a3d28'); for (let i = 0; i < 6; i++) { const a = i * 1.1; pr(placed(new THREE.TorusGeometry(.016, .0045, 5, 9, 4), -.14 + Math.cos(a) * .024, .279, .04 + Math.sin(a) * .024, 1.4, a, 0), '#c4695e'); } } // bait tin
  const pm = add(joined(props.map(g => g)), M('#fff', { vertexColors: true, side: THREE.DoubleSide, roughness: .55 }));
  // lantern on the bow
  const LN = BOAT.lantern = new THREE.Group(); LN.position.set(0, HULL.sheer(1) + .10, zt(1) + .05); const iron = []; const ir = (g) => iron.push(tinted(g, '#2b2a2a')); ir(placed(new THREE.CylinderGeometry(.052, .062, .022, 8), 0, .011, 0)); ir(placed(new THREE.CylinderGeometry(.015, .06, .05, 8), 0, .185, 0)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; ir(placed(new THREE.CylinderGeometry(.0045, .0045, .145, 5), Math.cos(a) * .046, .09, Math.sin(a) * .046)); } ir(placed(new THREE.TorusGeometry(.032, .005, 5, 14), 0, .235, 0));
  const lm = new THREE.Mesh(joined(iron), M('#fff', { vertexColors: true, roughness: .4, metalness: .5 })); lm.castShadow = false; const gl = BOAT.glow = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .13, 10), new THREE.MeshBasicMaterial({ color: '#ffb45a' })); gl.position.y = .09; LN.add(lm, gl); LN.traverse(o => o.layers.set(LAYER.NOREFLECT)); grp.add(LN);
  const lp = BOAT.lamp = new THREE.PointLight('#ffb060', 0, 26, 1.7); lp.position.set(0, .45, 0); lp.layers.enableAll(); LN.add(lp);
  G.scene.add(grp);
}

// ---- moving -------------------------------------------------------------------------------
function placeBoat(x, z, yaw) { BOAT.pos.set(x, 0, z); BOAT.yaw = yaw; BOAT.vel.set(0, 0, 0); BOAT.yawV = 0; BOAT.speed = 0; poseBoat(0); }
const fwd = (yaw, out = V3()) => out.set(-Math.sin(yaw), 0, -Math.cos(yaw));

function flowAt(x, z, out) { // river current
  const P = G.place; out.set(0, 0, 0); if (!P.current) return out; const d = TER.riverX(z - 1) - TER.riverX(z + 1), L = Math.hypot(d, 2), s = clamp(TER.s(x, z) / 9), e = 1 - sstep(96, 116, Math.abs(z)); return out.set(d / L, 0, -2 / L).multiplyScalar(P.current * s * e * .5);
}
const _f = V3(), _r = V3(), _fl = V3();
function updateBoat(dt) {
  const B = BOAT, f = fwd(B.yaw, _f); let wantF = B.inF, wantT = B.inT; const mod = (G.cat && G.cat.mods.boat) || 1;
  const drive = !!G.motor && G.motor.on() && !B.lock && !G.titleOn, rowing = !drive && (Math.abs(wantF) > .08 || Math.abs(wantT) > .08); B.rowing = rowing && !B.lock; if (B.lock) { wantF = wantT = 0; }
  B.row = damp(B.row, B.rowing ? 1 : 0, 5, dt);
  // pick the side to paddle on: a turn uses the far side, going straight changes sides every few strokes
  if (Math.abs(wantT) > .25) B.sideTo = wantT > 0 ? -1 : 1; else if (B.strokes >= 3) { B.sideTo = -B.sideTo; B.strokes = 0; }
  B.side = damp(B.side, B.sideTo, 4.5, dt);
  const push0 = B.stroke; if (B.rowing) { B.stroke += dt * (.62 + .22 * Math.abs(wantF)) * Math.sqrt(mod); } else if (B.stroke % 1 > .02) { B.stroke += dt * .8; if (Math.floor(B.stroke) > Math.floor(push0)) B.stroke = Math.floor(B.stroke); }
  const ph = B.stroke % 1, pull = ph > .08 && ph < .52 ? Math.sin((ph - .08) / .44 * Math.PI) : 0; B.pull = B.rowing ? pull : 0;
  if (Math.floor(B.stroke) > Math.floor(push0)) B.strokes = (B.strokes || 0) + 1;
  if (B.rowing) { const p = pull * 2.55 * mod; B.vel.addScaledVector(f, (wantF * p) * dt); B.yawV += -wantT * (.35 + pull * 1.25) * dt * (wantF < -.1 ? -1 : 1) * 1.15; if (Math.abs(wantF) < .1) B.vel.addScaledVector(f, Math.abs(wantT) * pull * .25 * dt); }
  if (B.rowing && push0 % 1 < .1 && ph >= .1) { const w = paddleTipWorld(); ring(w.x, w.z, .9); G.fx && G.fx.drops(w, 7, .9); G.sfx && G.sfx.paddle(); }
  if (B.rowing && push0 % 1 < .52 && ph >= .52) { const w = paddleTipWorld(); ring(w.x, w.z, .55); G.sfx && G.sfx.drip(); }
  // the motor, or else water slows the boat, mostly sideways
  if (drive) G.motor.drive(B, f, wantF, wantT, dt); else { const al = B.vel.dot(f); _r.set(-f.z, 0, f.x); const sl = B.vel.dot(_r); const a2 = al * Math.exp(-dt * (.34 + Math.abs(al) * .16)), s2 = sl * Math.exp(-dt * 2.2); B.vel.copy(f).multiplyScalar(a2).addScaledVector(_r, s2); B.yawV *= Math.exp(-dt * 1.35); } if (G.motor) G.motor.update(dt);
  flowAt(B.pos.x, B.pos.z, _fl); if (B.moored || G.dive && G.dive.on) _fl.multiplyScalar(0); _fl.multiplyScalar(G.fishing && G.fishing.state !== 'idle' ? .12 : 1);
  if (B.tow) { B.vel.addScaledVector(B.tow, dt); }
  const ns = clamp(Math.ceil(B.vel.length() * dt / .07), 1, 6), h = dt / ns; for (let i = 0; i < ns; i++) { moveBoat(B.pos.x + (B.vel.x + _fl.x) * h, B.pos.z + (B.vel.z + _fl.z) * h, h); B.yaw = wrapA(B.yaw + B.yawV * h); bumpSolids(); } B.speed = B.vel.length();
  poseBoat(dt);
}
// Points along the boat with the width of the hull at each, used for every bump.
const HITS = [[2.0, .2], [1.55, .5], [.85, .72], [0, .76], [-.85, .74], [-1.6, .64], [-2.0, .52]]; // metres toward the bow, half width
function nearest(o, x, z) { const dx = o.x1 - o.x0, dz = o.z1 - o.z0, l = dx * dx + dz * dz, k = l ? clamp(((x - o.x0) * dx + (z - o.z0) * dz) / l) : 0; return [o.x0 + dx * k, o.z0 + dz * k]; }
G.solidAt = (x, z, pad = 0) => (G.solids || []).find(o => { const [a, b] = nearest(o, x, z); return Math.hypot(x - a, z - b) < o.r + pad; });

function moveBoat(nx, nz, dt) { // the shore, the shallows and sheet ice
  const B = BOAT, s = Math.sin(B.yaw), c = Math.cos(B.yaw), hit = (x, z) => { for (const [k, w] of [[1.8, 0], [.7, .5], [.7, -.5], [-.6, .6], [-.6, -.6], [-1.75, .4], [-1.75, -.4]]) { const px = x - s * k + c * w, pz = z - c * k - s * w; if (!TER.free(px, pz)) return [px, pz]; } return null; };
  const h = hit(nx, nz); if (!h) { B.pos.x = nx; B.pos.z = nz; return; }
  // slide back toward deeper water
  let gx = TER.s(h[0] + 2, h[1]) - TER.s(h[0] - 2, h[1]) - (TER.ice(h[0] + 2, h[1]) - TER.ice(h[0] - 2, h[1])) * 22, gz = TER.s(h[0], h[1] + 2) - TER.s(h[0], h[1] - 2) - (TER.ice(h[0], h[1] + 2) - TER.ice(h[0], h[1] - 2)) * 22;
  const L = Math.hypot(gx, gz) || 1; gx /= L; gz /= L; thud(B, gx, gz);
  B.pos.x += gx * dt * .55; B.pos.z += gz * dt * .55; const lx = h[0] - B.pos.x, lz = h[1] - B.pos.z; B.yawV += clamp((lz * gx - lx * gz), -1, 1) * dt * .5; B.hitT = G.t;
}
function thud(B, gx, gz) { // stop the part of the speed that goes into the thing you hit
  const vn = B.vel.x * gx + B.vel.z * gz; if (vn >= 0) return; if (vn < -.3 && G.t - (B.thudT || -9) > .5) { B.thudT = G.t; G.sfx && G.sfx.knock(clamp(-vn)); B.bump = clamp(-vn) * .5; } B.vel.x -= gx * vn * 1.2; B.vel.z -= gz * vn * 1.2;
}
function bumpSolids() { // jetty, bridge posts, rocks and loose ice: pushed right out, so the hull never goes through
  const B = BOAT, near = (G.solids || []).filter(o => { const [a, b] = nearest(o, B.pos.x, B.pos.z); return Math.hypot(B.pos.x - a, B.pos.z - b) < o.r + 3.2; }), old = [B.pos.x, B.pos.z];
  for (let n = 0; n < 6; n++) { let worst = null; for (const [k, w] of HITS) { const ox = -Math.sin(B.yaw) * k, oz = -Math.cos(B.yaw) * k, px = B.pos.x + ox, pz = B.pos.z + oz; for (const o of near) { const [a, b] = nearest(o, px, pz), dx = px - a, dz = pz - b, d = Math.hypot(dx, dz), pen = o.r + w - d; if (pen > .002 && (!worst || pen > worst.pen)) worst = { pen, gx: d > .001 ? dx / d : -ox, gz: d > .001 ? dz / d : -oz, ox, oz }; } }
    if (!worst) break; const { pen, gx, gz, ox, oz } = worst, arm = oz * gx - ox * gz; // arm: how much this push also turns the boat
    B.pos.x += gx * pen; B.pos.z += gz * pen; if (n === 0) { thud(B, gx, gz); if (B.yawV * arm < 0) B.yawV *= -.15; B.yawV += clamp(arm, -1, 1) * Math.min(pen, .1) * .6; } B.hitT = G.t; }
  if (near.length && !TER.free(B.pos.x, B.pos.z)) { B.pos.x = old[0]; B.pos.z = old[1]; }
  for (const w of G.floes || []) { if (Math.hypot(w.x - B.pos.x, w.z - B.pos.z) > w.r * 1.1 + 3) continue; for (const [k, hw] of HITS) { const px = B.pos.x - Math.sin(B.yaw) * k, pz = B.pos.z - Math.cos(B.yaw) * k, dx = w.x - px, dz = w.z - pz, d = Math.hypot(dx, dz) || .01, pen = w.r * 1.06 + hw - d; if (pen <= 0) continue; const ux = dx / d, uz = dz / d, give = TER.s(w.x + ux * pen, w.z + uz * pen) > 4 && TER.ice(w.x + ux * pen, w.z + uz * pen) < .46 ? 1 : 0; // ice drifts away if there is room, else it stops you
    w.x += ux * pen * give; w.z += uz * pen * give; w.vx += ux * .12 * B.speed * give; w.vz += uz * .12 * B.speed * give; if (!give) { B.pos.x -= ux * pen; B.pos.z -= uz * pen; thud(B, -ux, -uz); } else if (w.r > 1) B.vel.multiplyScalar(.985); if (!w.t || G.t - w.t > 1.5) { w.t = G.t; G.sfx && G.sfx.knock(.35); } } }
}
function poseBoat(dt) {
  const B = BOAT, f = fwd(B.yaw), rx = -f.z, rz = f.x, x = B.pos.x, z = B.pos.z, c = Math.cos(B.yaw), s = Math.sin(B.yaw);
  const a = waveY(x + f.x * 1.5, z + f.z * 1.5), b = waveY(x - f.x * 1.5, z - f.z * 1.5), l = waveY(x - rx * .7, z - rz * .7), r = waveY(x + rx * .7, z + rz * .7);
  const k = dt ? dt : 1, still = G.opt && G.opt.calm ? .35 : 1; B.bump = damp(B.bump || 0, 0, 4, k);
  B.y = damp(B.y, (a + b) / 2, 4, k); B.pitch = damp(B.pitch, ((a - b) / 3 * .9 + clamp(B.speed * .010, 0, .042) + (B.pull || 0) * .012 - B.bump * .05) * still, 4, k); B.roll = damp(B.roll, ((l - r) / 1.4 * .7 + B.tilt - clamp(B.yawV * B.speed * .022, -.09, .09) * (G.motor && G.motor.hold || 0) + (B.pull || 0) * -.02 * B.side + Math.sin(G.t * .7) * .004) * still, 3, k);
  B.group.position.set(x, B.y * .9, z); B.group.rotation.set(B.pitch, B.yaw, -B.roll, 'YXZ'); B.group.updateMatrixWorld(true);
  const night = G.night || 0; B.lamp.intensity = 7.5 * sstep(.25, .8, night) * (1 + .06 * Math.sin(G.t * 11) + .05 * Math.sin(G.t * 17.3)); B.glow.material.color.setRGB(1, .55, .2).multiplyScalar(lerp(.35, 5, sstep(.25, .8, night)));
}
