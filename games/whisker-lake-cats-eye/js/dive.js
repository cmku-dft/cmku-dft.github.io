'use strict';
// Diving in the Luminous Cave: hold your breath, keep still by a crevice, and use the harpoon when a fish comes out.
const DV = G.dive = { on: false, under: false, showing: false, sites: [], pos: V3(), vel: V3(), breath: 1, bag: [], sense: 0 };
const BREATH = 40, BAG = 3, REACH = 7.5; // seconds of air (RiverClan cats have twice as much), fish you can carry, length of the cord
DV.max = () => BREATH * ((G.cat && G.cat.mods.breath) || 1);

// ---- crevices ----------------------------------------------------------------------------------------
DV.plan = () => { // choose places on the bed of the cave, some of them close to where the boat starts
  const r = rng(909), S = G.place.start, L = DV.sites = [], ok = (x, z) => { const d = TER.depth(x, z), s = TER.s(x, z); return s > 3.6 && d > 3 && d < 10.8 && TER.slope(x, z) < .62 && !L.some(q => Math.hypot(q.x - x, q.z - z) < 8); };
  for (const [n, r0, r1] of [[4, 5, 17], [11, 12, 48]]) for (let i = 0; i < 1500 && L.length < n; i++) { const a = r() * TAU, q = r.range(r0, r1), x = S[0] + Math.cos(a) * q, z = S[1] + Math.sin(a) * q; if (!ok(x, z)) continue; let fx = TER.s(x + 2, z) - TER.s(x - 2, z), fz = TER.s(x, z + 2) - TER.s(x, z - 2); const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; L.push({ x, z, fx, fz, a: Math.atan2(-fx, -fz), y: TER.h(x, z) - .22, color: r.pick(CRYSTAL), v: L.length % 2 }); }
  return L;
};
const CRACK = p => { const y = clamp((p[1] - .22) / .92), w = (hash2(3, 1, 1) + noise2(p[1] * 3.1, 4, 5)) * .05; return Math.max(Math.hypot(p[0] - .16 * y * y + .05 - w, p[1] - (.22 + .92 * y)) - lerp(.33, .07, Math.pow(y, .8)), -1.5 - p[2]); }; // a leaning slit, wide at the foot
function mound(seed) { // a heap of rock with a narrow dark opening in front
  const j = k => (hash2(k, seed, 7) - .5) * .3, body = p => { let d = capsule(p, [-.78 + j(1), .15, .28], [-.62, .92 + j(2), .36], .74, .46); d = smin(d, capsule(p, [.8, .12, .30], [.66 + j(3), .78 + j(4), .34], .78, .50), .14); d = smin(d, capsule(p, [-.45, 1.30 + j(5), .34], [.42, 1.22 + j(6), .30], .42, .38), .14); d = smin(d, capsule(p, [0, .5, .85], [0, .2, 1.1], .85, .9), .2); return d + .10 * noise2(p[0] * 2.6 + seed, p[1] * 2.6 + p[2] * 2.1, seed) + .045 * noise2(p[0] * 7, p[1] * 7 + p[2] * 6, seed + 2); };
  const g = meshFrom(p => Math.max(body(p), -CRACK(p)), [-1.75, -.5, -.95], [1.8, 1.95, 2.1], .088);
  const hole = meshFrom(p => Math.max(CRACK(p) - .035, body(p) + .13, -.9 - p[2]), [-.6, -.3, -1], [.6, 1.5, 1.6], .07);
  return [colorize(g, (x, y, z) => { const c = CRACK([x, y, z]), k = c < .07 && z > -.75 ? sstep(-.72, -.05, z) : 0; return hex('#fff').multiplyScalar(lerp(1, .015, k)); }), hole];
}
DV.load = () => {
  DV.sites = G.place.indoor ? DV.sites : []; DV.stop(); if (!G.place.indoor) return; const mat = rockMaterial('#7b7f88'); mat.vertexColors = true; const gs = [mound(3), mound(8)], dark = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vWP; void main(){ vWP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }', fragmentShader: `varying vec3 vWP; ${GLSL_FOG} void main(){ gl_FragColor=vec4(waterFog(vec3(.0004,.0012,.0018),vWP),1.); }` });
  for (const q of DV.sites) { const m = new THREE.Mesh(gs[q.v][0], mat); m.position.set(q.x, q.y, q.z); m.rotation.y = q.a; m.receiveShadow = true; G.world.add(m); const dk = new THREE.Mesh(gs[q.v][1], dark); m.add(dk); q.mouth = V3(q.x + q.fx * .55, q.y + .62, q.z + q.fz * .55); q.fish = null; q.st = 'empty'; q.t = 0; }
  // soft plants on the bed, thicker beside the crevices
  const r = rng(31), L = [], put = (x, z) => { const d = TER.depth(x, z); if (d < 1.6 || TER.s(x, z) < 1.5) return; if (DV.sites.some(q => Math.hypot(q.x + q.fx * 1.3 - x, q.z + q.fz * 1.3 - z) < 1.15)) return; const s = Math.min(d * .6, r.range(.5, 1.5)); L.push({ x, z, y: -d - .05, s, sx: r.range(.5, .9), a: r() * TAU, c: hex(r.pick(['#4fd6c0', '#5fa8e8', '#8f7fe0', '#58e0a0'])).multiplyScalar(r.range(.7, 1.2)) }); };
  for (let i = 0; i < 1500 * G.Q.grass + 300; i++) { const x = r.range(-50, 50), z = r.range(-50, 50); if (noise2(x * .11, z * .11, 88) > .05) put(x, z); } for (const q of DV.sites) for (let i = 0; i < 14; i++) { const a = r() * TAU, k = r.range(1.7, 3.2); put(q.x + Math.cos(a) * k, q.z + Math.sin(a) * k); }
  patches(crossCards(2), bladeMat('grass'), L, 34, { noRefl: true });
  DV.lamp = new THREE.PointLight('#bff4ff', 0, 22, 1.1); DV.lamp.layers.enableAll(); G.world.add(DV.lamp); DV.sky = new THREE.HemisphereLight('#7fd4ff', '#1c5a66', 0); DV.sky.layers.enableAll(); G.world.add(DV.sky);
};

// ---- harpoon, bubbles and drifting specks ----------------------------------------------------------------
DV.init = () => {
  const rig = DV.rig = new THREE.Group(); G.scene.add(rig); const P = [], add = (g, c, sh) => P.push(tinted(g, c, sh)); // the harpoon points along -z, held at the origin
  add(tubeGeo([V3(0, 0, .52), V3(0, 0, -.55)], .0125, 9), '#a8743f', (x, y, z) => .75 + .35 * hash2(Math.round(x * 400), Math.round(z * 60), 2)); for (const z of [.12, .05, -.04]) add(placed(new THREE.TorusGeometry(.0135, .003, 6, 12), 0, 0, z), '#c4402c'); add(tubeGeo([V3(0, 0, -.53), V3(0, 0, -.80)], [.0085, .006], 8), '#c8d2da'); add(placed(new THREE.ConeGeometry(.017, .085, 8), 0, 0, -.835, -Math.PI / 2), '#e4ecf2'); for (const s of [-1, 1]) add(placed(new THREE.ConeGeometry(.007, .062, 5), s * .017, 0, -.775, Math.PI / 2 - .15, 0, s * .45), '#c8d2da'); add(placed(new THREE.TorusGeometry(.012, .0028, 6, 12), 0, 0, .53), '#c8d2da');
  const m = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .15 }), { key: 'harp', noFog: true, light: 'outgoingLight+=diffuseColor.rgb*vec3(.10,.16,.19);' }); DV.sp = new THREE.Mesh(joined(P), m); DV.sp.layers.set(LAYER.NOREFLECT); DV.sp.frustumCulled = false; DV.sp.visible = false; G.scene.add(DV.sp);
  const cm = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vWP; void main(){ vWP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 vWP; ${GLSL_FOG} void main(){ gl_FragColor=vec4(waterFog(vec3(.62,.16,.10),vWP),.95); }` }), cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 6), 3)); const ix = []; for (let i = 0; i < 15; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } cg.setIndex(ix); DV.cord = new THREE.Mesh(cg, cm); DV.cord.frustumCulled = false; DV.cord.visible = false; DV.cord.layers.set(LAYER.CLEAR); G.scene.add(DV.cord);
  const N = 170, g = new THREE.BufferGeometry(); DV.bp = new Float32Array(N * 3).fill(-999); DV.bs = new Float32Array(N); DV.bub = []; g.setAttribute('position', new THREE.BufferAttribute(DV.bp, 3)); g.setAttribute('aS', new THREE.BufferAttribute(DV.bs, 1)); const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 600 } }, vertexShader: 'attribute float aS; uniform float uPx; varying float vF; void main(){ vec4 p=viewMatrix*vec4(position,1.); vF=smoothstep(.08,.35,-p.z)*exp(p.z*.07); gl_Position=projectionMatrix*p; gl_PointSize=clamp(aS*uPx/-p.z,1.,70.); }', fragmentShader: 'varying float vF; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.)discard; float rim=smoothstep(.55,.95,d); float hl=smoothstep(.22,.0,length(q-vec2(-.17,-.19))); gl_FragColor=vec4(vec3(.55,.85,.95)*(.25+rim*.6)+hl*1.3,(.10+rim*.55+hl)*vF); }' }); DV.bpts = new THREE.Points(g, bm); DV.bpts.frustumCulled = false; DV.bpts.layers.set(LAYER.CLEAR); DV.bpts.renderOrder = 22; DV.bpts.visible = false; G.scene.add(DV.bpts);
  const sp = [], sr = []; for (let i = 0; i < 420; i++) { sp.push(rand(14), rand(14), rand(14)); sr.push(Math.random()); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('aR', new THREE.Float32BufferAttribute(sr, 1)); const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 600 } }, vertexShader: 'attribute float aR; uniform float uTime,uPx; varying float vA; void main(){ vec3 B=vec3(14.); vec3 p=position+vec3(sin(uTime*.2+aR*30.),-.12*uTime*(.4+aR),cos(uTime*.17+aR*50.))*vec3(.5,1.,.5); p=mod(p-cameraPosition+7.,B)-7.+cameraPosition; vec4 v=viewMatrix*vec4(p,1.); vA=smoothstep(7.,3.,-v.z)*smoothstep(.2,.8,-v.z)*step(p.y,-.05)*(.3+.7*aR); gl_Position=projectionMatrix*v; gl_PointSize=clamp((.006+.010*aR)*uPx/-v.z,1.,10.); }', fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.45,.85,.9),smoothstep(1.,.1,d)*vA*.42); }' }); DV.specks = new THREE.Points(sg, sm); DV.specks.frustumCulled = false; DV.specks.layers.set(LAYER.CLEAR); DV.specks.renderOrder = 21; DV.specks.visible = false; G.scene.add(DV.specks);
};
DV.bubbles = (p, n, s = .02, sp = .12) => { for (let i = 0; i < n; i++) { const k = DV.bi = ((DV.bi || 0) + 1) % DV.bs.length; DV.bub[k] = { x: p.x + rand(-sp, sp), y: p.y + rand(-sp, sp), z: p.z + rand(-sp, sp), s: s * rand(.4, 1.5), v: rand(.5, 1.1), q: rand(9) }; } };

// ---- in and out of the water ---------------------------------------------------------------------------------
DV.can = () => !DV.on && !DV.showing && G.place && G.place.indoor && G.fishing.state === 'idle' && TER.depth(BOAT.pos.x, BOAT.pos.z) > 1.8;
DV.start = () => {
  if (!DV.can()) return; if (G.pilot) G.pilot.stop(); BOAT.lock = true; BOAT.vel.set(0, 0, 0); const w = [1.75, -1.75].map(x => BOAT.group.localToWorld(V3(x, 0, -.2))).sort((a, b) => TER.depth(b.x, b.z) - TER.depth(a.x, a.z))[0];
  Object.assign(DV, { on: true, breath: 1, bag: [], t: 0, quiet: 0, faint: 0, shot: null, kick: 0, low: 0, still: 0, held: false, aim: null, spread: 0, air: false, stroke: 0, cool: 0, calmT: 0 }); DV.pos.set(w.x, -.85, w.z); DV.vel.set(0, -2.4, 0); DV.base = BOAT.yaw; const L = G.look; L.ty = L.yaw; L.tp = -.42; L.pitch = -.9; FX.splash(w.x, w.z, 1.5); G.sfx.gulp(); G.sfx.splash(.9);
  for (const g of PAW.arm) DV.rig.add(g); DV.sp.visible = DV.specks.visible = DV.bpts.visible = true; DV.bubbles(DV.pos, 46, .03, .5); for (const q of DV.sites) DV.stock(q);
  if ((G.save.seen.haul || 0) < 2) { const q = DV.sites.slice().sort((a, b) => a.mouth.distanceTo(DV.pos) - b.mouth.distanceTo(DV.pos))[0]; if (q) { const d = V3(q.x + q.fx * 2.5, 0, q.z + q.fz * 2.5).sub(DV.pos); L.ty = L.yaw + wrapA(Math.atan2(-d.x, -d.z) - DV.base - L.yaw); } } // the first times, look at the nearest crevice
  G.save.seen.dive = (G.save.seen.dive || 0) + 1; G.ui.dive();
};
DV.stop = () => { // leave the water at once, without a count of the catch
  if (!DV.on && !DV.showing) return; DV.on = DV.under = DV.showing = false; for (const g of PAW.arm) BOAT.group.add(g); for (const k of ['sp', 'specks', 'bpts', 'cord']) DV[k].visible = false; if (DV.lamp) DV.lamp.intensity = DV.sky.intensity = 0; for (const q of DV.sites) { if (q.fish) { FI.remove(q.fish); q.fish = null; } } for (const o of DV.bag) if (FI.list.includes(o)) FI.remove(o); if (DV.shot && DV.shot.o && FI.list.includes(DV.shot.o)) FI.remove(DV.shot.o); DV.bag = []; DV.shot = null; DV.aim = null; DV.held = false; BOAT.lock = false; const f = G.final.uniforms; f.uDive.value = f.uLow.value = 0; G.look.ty = clamp(wrapA(G.look.ty), -2.7, 2.7); G.look.yaw = G.look.ty; G.look.tp = -.1; G.ui.dive();
};
DV.home = () => { if (!DV.on || !DV.air || DV.showing || DV.shot) return; const p = DV.pos; FX.splash(p.x, p.z, .6); G.sfx.splash(.5); DV.count(); DV.stop(); };
// fish you carried to the surface are yours
DV.count = () => { G.fishing.castAt = [DV.pos.x, DV.pos.z]; const L = DV.bag.map(o => { const r = G.catchFish(o, null); if (FI.list.includes(o)) FI.remove(o); return r; }); DV.bag = []; if (L.length) { DV.showing = true; G.sfx.catch(L.some(r => r.f.rare < .25)); G.ui.showHaul(L); } };

// ---- fish that live in the crevices ------------------------------------------------------------------------------
DV.stock = q => {
  if (q.fish) return; const depth = -q.mouth.y, L = FI.kinds().map(f => { let w = Math.pow(f.rare, .72); if (f.id === 'cavefish') w *= .55; if (f.d[1] < depth - 2.5) w *= .3; if (f.d[0] > depth + 4) w *= .25; if (f.rare < .12 && G.cat.mods.rare) w *= G.cat.mods.rare; return [f, w]; }); let t = L.reduce((a, b) => a + b[1], 0) * Math.random(), f = L[0][0]; for (const [k, w] of L) if ((t -= w) <= 0) { f = k; break; }
  const cm = FI.sizeOf(f), o = FI.add(f, q.x, q.mouth.y, q.z, cm); o.st = 'crev'; o.dir.set(q.fx, 0, q.fz); q.fish = o; q.st = 'hide'; q.t = rand(1.6, 3.8); DV.place(q, 0);
};
DV.place = (q, k) => { const o = q.fish, L = o.len, d = lerp(-.75 - L * .5, .55 + L * .62, k), wob = k > .6 ? 1 : 0; o.pos.set(q.x + q.fx * (.35 + d) + Math.cos(q.a) * (q.sx || 0) * wob, q.mouth.y - .14 + (q.sy || 0) * wob, q.z + q.fz * (.35 + d) - Math.sin(q.a) * (q.sx || 0) * wob); };
DV.updateSites = dt => {
  const p = DV.pos; let sense = 0; for (const q of DV.sites) {
    const o = q.fish; if (!o) { q.t -= dt; if (q.t < 0 && Math.hypot(p.x - q.x, p.z - q.z) > 7) DV.stock(q); continue; } if (o.st !== 'crev') continue; const dx = p.x - q.mouth.x, dy = p.y - q.mouth.y, dz = p.z - q.mouth.z, D = Math.hypot(dx, dy, dz), front = (dx * q.fx + dz * q.fz) / (D || 1), near = D < 8.5, still = DV.still > .55, scary = D < 1.05 || (D < 4.5 && DV.speed > 1.05) || DV.quiet > 0;
    if (q.st === 'hide') { q.k = damp(q.k || 0, 0, 9, dt); if (near && still && !scary && DV.under) { q.t -= dt; sense = Math.max(sense, 1 - q.t / 4); if (q.t < 0) { q.feint = Math.random() < (DV.easy ? 0 : .28); q.st = 'peek'; q.t = rand(.7, 1.5); DV.bubbles(q.mouth, 3, .012, .08); G.sfx.nib(); } } else if (near && !still) q.t = Math.min(5, q.t + dt * .25); if (near && Math.random() < dt * .35) DV.bubbles(q.mouth, 1, .013, .05); }
    else if (q.st === 'peek') { sense = 1; q.k = damp(q.k, .42, 4.5, dt); q.t -= dt; if (scary) q.st = 'dart'; else if (q.t < 0) { if (q.feint) { q.st = 'hide'; q.t = rand(1.2, 2.8); } else { q.st = 'out'; q.t = q.len = rand(2.8, 4.8) + (DV.easy ? 2 : 0); q.sx = 0; q.sy = 0; q.dr = Math.random() < .5 ? -1 : 1; } } }
    else if (q.st === 'out') { sense = 1; q.k = damp(q.k, 1, 2.6, dt); const a = 1 - q.t / q.len; q.sx = Math.sin(a * 3.1) * q.dr * (.5 + o.len * .45); q.sy = Math.sin(a * 5) * .12; q.t -= dt; if (scary) q.st = 'dart'; else if (q.t < 0) { q.st = 'hide'; q.t = rand(2, 4.5); } }
    if (q.st === 'dart') { q.k = damp(q.k, 0, 15, dt); if (q.k < .06) { q.st = 'hide'; q.t = rand(3.5, 6.5); DV.bubbles(q.mouth, 5, .014, .12); } }
    const old = o.pos.clone(); DV.place(q, q.k || 0); const side = q.st === 'out' ? clamp((o.pos.x - old.x) * Math.cos(q.a) - (o.pos.z - old.z) * Math.sin(q.a), -.02, .02) * 45 : 0; _t.set(q.fx + Math.cos(q.a) * side, (o.pos.y - old.y) * 6, q.fz - Math.sin(q.a) * side).normalize(); o.dir.lerp(_t, 1 - Math.exp(-dt * 5)).normalize(); o.v = q.st === 'dart' ? 2 : q.st === 'out' ? .55 : .2;
  }
  DV.sense = sense; DV.near = DV.sites.filter(q => q.fish && q.fish.st === 'crev').map(q => [q.mouth.distanceTo(p), q]).filter(e => e[0] < 7).sort((a, b) => a[0] - b[0]).map(e => e[1])[0] || null;
  { const c = G.cam, d = _t.set(0, 0, -1).applyQuaternion(c.quaternion).clone(); DV.target = FI.list.find(o => { if (!['crev', 'roam', 'flee', 'come'].includes(o.st) || !o.m.visible) return false; const q = DV.sites.find(q => q.fish === o); if (q && (q.k || 0) < .3) return false; const e = o.pos.clone().sub(c.position), a = e.dot(d); return a > .4 && a < REACH && e.addScaledVector(d, -a).length() < .13 + o.len * .3; }) || null; }
  for (const o of FI.list) if (o.st === 'roam' && DV.speed > .7 && o.pos.distanceTo(p) < 2.4) FI.scare(o, p.x, p.z);
};

// ---- swimming ----------------------------------------------------------------------------------------------------
DV.update = dt => {
  if (!DV.on) return; if (G.paused) return; const p = DV.pos, v = DV.vel, I = G.input, K = I.keys, k = (a, b) => (K[a] || K[b] ? 1 : 0); DV.t += dt; const yaw = DV.base + G.look.yaw, pit = G.look.pitch, cp = Math.cos(pit); const rc = DV.max();
  let f = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') * .7 - (I.py || 0), s = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (I.px || 0), u = (K.KeyE || DV.upHeld ? 1 : 0) - (K.KeyQ ? 1 : 0); if (DV.faint > 0) { f = s = 0; u = 1.6; }
  const A = 4.6; v.x += (-Math.sin(yaw) * cp * f + Math.cos(yaw) * s * .75) * A * dt; v.z += (-Math.cos(yaw) * cp * f - Math.sin(yaw) * s * .75) * A * dt; v.y += (Math.sin(pit) * f + u * .95) * A * dt; v.multiplyScalar(Math.exp(-dt * 1.75)); const work = Math.min(1, Math.hypot(f, s, u)); DV.work = damp(DV.work || 0, work, 6, dt); DV.stroke += dt * (.35 + 1.5 * DV.work);
  p.addScaledVector(v, dt);
  // the bed, the walls, the rock heaps and the boat above
  for (let n = 0; n < 2; n++) { const h = TER.h(p.x, p.z) + .5; if (p.y < h) { const gx = TER.h(p.x + .6, p.z) - TER.h(p.x - .6, p.z), gz = TER.h(p.x, p.z + .6) - TER.h(p.x, p.z - .6), l = Math.hypot(gx, 1.2, gz), e = (h - p.y) * 1.2 / l; p.x -= gx / l * e; p.z -= gz / l * e; p.y += 1.2 / l * e; const vn = (-v.x * gx + v.y * 1.2 - v.z * gz) / l; if (vn < 0) { v.x += gx / l * vn; v.y -= 1.2 / l * vn; v.z += gz / l * vn; } } }
  for (const q of DV.sites) { const cx = q.x - q.fx * .35, cy = q.y + .55, cz = q.z - q.fz * .35, dx = p.x - cx, dy = p.y - cy, dz = p.z - cz, d = Math.hypot(dx, dy * 1.05, dz), R = 1.72; if (d < R) { const e = (R - d) / (d || 1); p.x += dx * e; p.y += dy * e; p.z += dz * e; } }
  for (const b of G.solids || []) { const d = Math.hypot(p.x - b.x0, p.z - b.z0); if (d < b.r + .35 && d > .01) { const e = (b.r + .35 - d) / d; p.x += (p.x - b.x0) * e; p.z += (p.z - b.z0) * e; } }
  const top = .24, lb = BOAT.group.worldToLocal(p.clone()); if (Math.abs(lb.x) < 1.1 && Math.abs(lb.z) < 2.5 && p.y > -.8) { if (p.y < -.45) { p.y = -.8; v.y = Math.min(0, v.y); const e = BOAT.group.localToWorld(V3(lb.x < 0 ? -2 : 2, 0, lb.z)), l = Math.hypot(e.x - p.x, e.z - p.z) || 1; p.x += (e.x - p.x) / l * 1.5 * dt; p.z += (e.z - p.z) / l * 1.5 * dt; } else { const e = BOAT.group.localToWorld(V3(1.12 * (lb.x < 0 ? -1 : 1), 0, lb.z)); p.x = e.x; p.z = e.z; } }
  // the surface: your head pops out, or slips under again
  if (!DV.air && p.y > -.22 && v.y > -.1) { DV.air = true; v.y = 0; ring(p.x, p.z, 1.4); FX.splash(p.x, p.z, .5); G.sfx.splash(.35); if (DV.breath < .6 || DV.faint > 0) G.sfx.gasp(); } if (DV.air) { const down = f > .3 && pit < -.28 || K.KeyQ || DV.sink; DV.sink = false; if (down && DV.faint <= 0 && !DV.showing) { DV.air = false; p.y = -.42; v.y = -1.5; G.sfx.gulp(); FX.splash(p.x, p.z, .4); DV.bubbles(p, 22, .025, .35); } else { p.y = damp(p.y, top + waveY(p.x, p.z), 7, dt); v.y = 0; if (Math.random() < dt * 1.3) ring(p.x, p.z, .5); } } else p.y = Math.min(p.y, -.2);
  DV.under = p.y < 0; DV.speed = v.length(); DV.still = DV.speed < .5 ? DV.still + dt : 0;
  if (DV.under) { const was = DV.breath; DV.breath -= dt / rc * (DV.work > .5 ? 1.18 : 1); if (Math.floor(was * 10) > Math.floor(DV.breath * 10)) { DV.bubbles(V3(p.x, p.y - .12, p.z), 9, .022, .1); G.sfx.bubbles(5, .7); } if (was > .28 && DV.breath <= .28) G.ui.say('air'); if (DV.breath < .28) { DV.hb = (DV.hb || 0) - dt; if (DV.hb < 0) { DV.hb = lerp(.55, 1.05, DV.breath / .28); G.sfx.heart(); G.buzz && G.buzz(18); } }
    if (DV.breath <= 0 && DV.faint <= 0) { DV.breath = 0; DV.faint = 1; const c = DV.shot && DV.shot.o, o = c ? null : DV.bag.pop(); if (o) { o.st = 'flee'; o.m.visible = true; o.pos.set(p.x, p.y - .4, p.z); FI.scare(o, p.x, p.z); } if (c) { c.st = 'flee'; FI.scare(c, p.x, p.z); } DV.shot = null; DV.aim = null; G.ui.dive(); G.ui.say(o || c ? 'faintFish' : 'faint'); G.sfx.bubbles(12); } }
  else { DV.breath = Math.min(1, DV.breath + dt / 3.2); if (DV.faint > 0 && DV.breath > .45) DV.faint = 0; if (DV.bag.length && !DV.showing && !DV.shot) DV.count(); }
  DV.quiet = Math.max(0, DV.quiet - dt); DV.easy = G.save && kindsIn('cave') < 1 && !DV.bag.length; DV.updateSites(dt); DV.steer = clamp(s, -1, 1); DV.updateAim(dt); DV.updateShot(dt);
  DV.low = damp(DV.low || 0, DV.under ? DV.faint > 0 ? 1 : sstep(.30, .02, DV.breath) * .85 : 0, 4, dt); const U1 = G.final.uniforms; U1.uDive.value = damp(U1.uDive.value, DV.under ? 1 : 0, 9, dt); U1.uLow.value = DV.low; DV.kick = damp(DV.kick, 0, 7, dt); if (DV.lamp) { DV.lamp.position.copy(p).add(V3(-Math.sin(yaw) * .7, 1.3, -Math.cos(yaw) * .7)); DV.lamp.intensity = DV.under ? 5 : 0; DV.sky.intensity = DV.under ? 1.9 : 0; }
  // bubbles
  const N = DV.bs.length; for (let i = 0; i < N; i++) { const b = DV.bub[i]; if (!b) continue; b.y += b.v * dt; b.q += dt * 5; b.s *= 1 + dt * .06; if (b.y > -.03) { if (Math.random() < .12) ring(b.x, b.z, .25); DV.bub[i] = null; DV.bp[i * 3 + 1] = -999; continue; } DV.bp[i * 3] = b.x + Math.sin(b.q) * .02; DV.bp[i * 3 + 1] = b.y; DV.bp[i * 3 + 2] = b.z + Math.cos(b.q * .8) * .02; DV.bs[i] = b.s; } const g = DV.bpts.geometry.attributes; g.position.needsUpdate = g.aS.needsUpdate = true; const px = G.H / (2 * Math.tan(G.cam.fov * Math.PI / 360)); DV.bpts.material.uniforms.uPx.value = DV.specks.material.uniforms.uPx.value = px;
};
DV.camera = dt => {
  const L = G.look, c = G.cam, p = DV.pos, calm = G.opt.calm ? .3 : 1; L.idle += dt; L.yaw = damp(L.yaw, L.ty, 13, dt); L.pitch = damp(L.pitch, L.tp, 13, dt); const sw = Math.sin(DV.stroke * TAU) * DV.work;
  c.position.set(p.x, p.y + (DV.under ? Math.sin(G.t * 1.1) * .02 * calm : 0), p.z); c.rotation.set(L.pitch + sw * .010 * calm + DV.kick * .035, DV.base + L.yaw, (Math.sin(G.t * .7) * .012 + sw * .014 + DV.tug * Math.sin(G.t * 23) * .012) * calm); const want = (G.portrait ? 82 : 68) - (DV.aim ? 13 : DV.shot && DV.shot.fight ? 5 : DV.sense >= 1 && DV.under ? 7 : 0), nf = damp(c.fov, want, 3, dt || 1); if (Math.abs(nf - c.fov) > .01) { c.fov = nf; c.updateProjectionMatrix(); } c.updateMatrixWorld(true);
};

// ---- the harpoon --------------------------------------------------------------------------------------------------
const HOLD = V3(.23, -.22, -.42);
const WIDE = .078; // how far off the ring a hasty shot can go (radians)
// One button, like the rod: hold to aim and let go to shoot; with a fish on the cord, hold to pull it in.
DV.press = () => {
  if (DV.showing) { G.ui.closeHaul(); return; } if (!DV.on || DV.held) return; if (DV.shot) { DV.held = true; return; } if (DV.faint > 0) return; if (!DV.under) { DV.sink = true; return; } if (DV.bag.length >= BAG) { G.ui.say('full'); return; }
  DV.held = true; DV.aim = { t: 0 }; DV.spread = 1; G.sfx.tick();
};
DV.release = () => { DV.held = false; if (DV.aim) { DV.aim = null; if (DV.on && DV.under && DV.faint <= 0 && !DV.shot) DV.shoot(); } };
DV.updateAim = dt => { // the ring closes, stays small for a moment, then the paw gets tired and it opens and closes
  DV.tug = damp(DV.tug || 0, DV.shot && DV.shot.fight ? DV.shot.fight.run * .8 : 0, 8, dt); const a = DV.aim; if (!a) return; if (!DV.under || DV.faint > 0) { DV.aim = null; DV.held = false; return; }
  a.t += dt; const was = DV.spread, k = a.t < .85 ? Math.pow(1 - a.t / .85, 1.4) : .30 * (1 - Math.cos(Math.max(0, a.t - 1.15) * 3.3)); DV.spread = clamp(Math.max(k, (DV.speed - .45) * .5)); if (was > .12 && DV.spread <= .12) { G.sfx.tick(); G.buzz && G.buzz(12); }
};
DV.shoot = () => {
  const c = G.cam, d = V3(0, 0, -1).applyQuaternion(c.quaternion), from = DV.rig.localToWorld(HOLD.clone()); let R = 5; // aim where the ring points, at the distance of the fish under it
  for (const o of FI.list) { const q = _t.subVectors(o.pos, c.position), a = q.dot(d); if (a > .5 && a < REACH + 1 && q.addScaledVector(d, -a).length() < .25 + o.len * .5) R = Math.min(R, a); }
  const perfect = DV.spread <= .12, off = perfect ? 0 : DV.spread * WIDE * (DV.easy ? .5 : 1) * Math.sqrt(rand(.15, 1)), an = rand(TAU); d.addScaledVector(V3(1, 0, 0).applyQuaternion(c.quaternion), Math.cos(an) * off).addScaledVector(V3(0, 1, 0).applyQuaternion(c.quaternion), Math.sin(an) * off).normalize();
  const to = c.position.clone().addScaledVector(d, R); DV.shot = { p: from.clone(), d: to.sub(from).normalize(), go: true, r: 0, o: null, perfect }; DV.kick = 1; G.sfx.harpoon(); G.buzz && G.buzz(25); DV.bubbles(from, 14, .016, .06);
};
// ---- the tug of war: let go while the fish runs, pull while it rests ----
DV.hook = (S, o) => { const str = o.f.str * (.7 + .5 * (o.cm - o.f.cm[0]) / (o.f.cm[1] - o.f.cm[0] || 1)); S.fight = { st: S.perfect ? .75 : 1, str, ten: .3, run: 1, t: str < .15 ? .5 : rand(.8, 1.3), side: Math.random() < .5 ? -1 : 1, grace: .45, over: 0, tick: 0, n: 0, up: rand(-.3, .5) }; DV.held = false; };
DV.updateFight = (S, home, dt) => {
  const F = S.fight, o = S.o, m = mods(), line = POWER.line(), f = clamp(F.str * (.35 + .65 * F.st)), pull = DV.held && DV.faint <= 0; F.t -= dt; F.grace -= dt; const run = F.run, side = F.side * run, good = Math.max(0, -DV.steer * side), bad = Math.max(0, DV.steer * side);
  if (F.t < 0) { if (run) { F.run = 0; F.t = rand(1.5, 2.3) + (DV.easy ? .8 : 0); } else if (F.str > .15 && F.st > .12) { F.run = 1; F.n++; F.side = Math.random() < .5 ? -1 : 1; F.up = rand(-.4, .6); F.t = rand(.9, 1.4) * (.7 + f); G.sfx.swirl(); G.buzz && G.buzz(30); DV.bubbles(o.pos, 14, .02, .2); } else F.t = 1; }
  let want = .14 + (pull ? .26 + .28 * F.str / line + run * (.32 + .60 * f / line) : 0) + run * f * .30 / line + bad * .20 - good * .16; want *= pull ? (m.tension || 1) * .6 + .4 : 1; if (F.grace > 0) want = Math.min(want, .4);
  F.ten = damp(F.ten, clamp(want, 0, 1.35), want > F.ten ? 2.4 * (m.tension || 1) : 3.8, dt); F.over = F.ten > 1 ? F.over + dt : Math.max(0, F.over - dt * 2); if (F.over > .5) { o.st = 'flee'; FI.scare(o, DV.pos.x, DV.pos.z); S.o = null; S.fight = null; DV.quiet = 1.5; DV.kick = 1; G.sfx.snap(); G.buzz && G.buzz(80); DV.bubbles(o.pos, 24, .022, .25); G.ui.say('slip'); return; }
  F.st = clamp(F.st - dt * (1 + .16 * gear('rod')) * (run ? 0.05 + good * .11 : pull ? .35 : 0) / (.34 + 2.3 * Math.pow(F.str, 1.5)) + (run || pull ? 0 : dt * .02));
  // where the harpoon and the fish on it go
  const d = S.p.clone().sub(home), L = d.length() || .01; d.divideScalar(L); const rt = V3(-d.z, 0, d.x).normalize(); let v = 0; if (run) v += (1 + 3.6 * f) * (pull ? .45 : 1) * (1 - good * .4); if (pull) v -= POWER.reel() * 1.25 * (run ? .3 : 1.45 - f * .7); if (!run && !pull) v += .12;
  if (F.st < .02) v = Math.min(v, pull ? -4.5 : -1.6); // worn out: it just comes along
  const near = L < 1.3 && F.st > .16 && F.str > .15; if (near && !run) { F.run = 1; F.t = rand(.9, 1.3); F.up = .3; G.ui.say('dash'); G.sfx.swirl(); F.n++; }
  S.p.addScaledVector(d, Math.max(v * dt, -L + .2)).addScaledVector(rt, side * (.5 + 1.7 * f) * dt); S.p.y += run * F.up * f * dt * 1.6; const b = S.p.clone().addScaledVector(d, .72), h = TER.h(b.x, b.z) + .3; if (b.y < h) S.p.y += h - b.y; if (b.y > -.35) S.p.y -= b.y + .35;
  const e = S.p.clone().sub(home), M = e.length(); S.d.copy(e.divideScalar(M || 1)); if (run) DV.vel.addScaledVector(S.d, f * 2.6 * dt); if (M > REACH) { S.p.copy(home).addScaledVector(S.d, REACH); DV.vel.addScaledVector(S.d, 3.2 * dt); } S.r = M;
  if (pull) { F.tick -= dt; if (F.tick < 0) { F.tick = run ? .3 : .17; G.sfx.tick(); } }
  // keep the fish in view unless you are looking around yourself
  const G1 = G.look; if (G1.idle > .5) { const q = b.sub(DV.pos), k = 1 - Math.exp(-dt * 2.6); G1.ty += wrapA(Math.atan2(-q.x, -q.z) - DV.base - G1.ty) * k; G1.tp += (clamp(Math.atan2(q.y, Math.hypot(q.x, q.z)), -1.3, 1.3) - G1.tp) * k; }
  // the fish itself
  const w = Math.sin(G.t * (run ? 19 : 9)) * (run ? .28 : .14); o.pos.copy(S.p).addScaledVector(S.d, .72); if (run) _t.copy(S.d).multiplyScalar(.75).addScaledVector(rt, side * 1.1 + w); else _t.copy(rt).multiplyScalar(F.side).addScaledVector(S.d, w - .25); _t.y += run * F.up * .4; o.dir.lerp(_t.normalize(), 1 - Math.exp(-dt * 7)).normalize(); o.v = run ? 2.2 : .9; if (Math.random() < dt * (run ? 22 : 6)) DV.bubbles(o.pos, 1, .015, .12);
  if (M < .95 && !(F.st > .16 && F.str > .15)) S.fight = null; // close enough: into the paws
};
DV.updateShot = dt => {
  const S = DV.shot; if (!S) return; const home = DV.rig.localToWorld(HOLD.clone());
  if (S.go) {
    const st = 15 * dt, a = S.p.clone().addScaledVector(S.d, .8); S.p.addScaledVector(S.d, st); S.r += st; const b = S.p.clone().addScaledVector(S.d, .86), ab = b.clone().sub(a), l2 = ab.lengthSq();
    for (const o of FI.list) { if (!['crev', 'roam', 'flee', 'come'].includes(o.st) || !o.m.visible) continue; const q = DV.sites.find(q => q.fish === o); if (q && (q.k || 0) < .30) continue; let best = 9; for (const e of [-.36, -.12, .12, .34]) { const c = o.pos.clone().addScaledVector(o.dir, e * o.len), k = clamp(_t.subVectors(c, a).dot(ab) / l2); best = Math.min(best, c.distanceTo(a.clone().addScaledVector(ab, k))); }
      if (best < .10 + o.len * .13 + (DV.easy ? .06 : 0)) { S.o = o; S.go = false; o.st = 'spear'; if (q) { q.fish = null; q.st = 'empty'; q.t = rand(16, 30); } S.off = o.pos.clone().sub(S.p).dot(S.d); G.sfx.hit(); G.buzz && G.buzz([30, 30, 50]); DV.bubbles(o.pos, 20, .02, .2); DV.quiet = 1.2; DV.hook(S, o); G.ui.say('x', (S.perfect ? T('perfect') + ' ' : '') + L2(o.f.n) + '!'); break; } }
    const h = TER.h(b.x, b.z), wall = b.y < h || DV.sites.some(q => { const [x, y, z] = DV.local(q, b); return Math.hypot(x / 1.25, (y - .6) / 1.05, (z - .45) / 1.1) < 1 && !(Math.abs(x) < .27 && y < 1.1 && y > .05); }); if (S.go && (wall || S.r > REACH || b.y > -.05)) { S.go = false; if (wall) { G.sfx.knock(.6); DV.bubbles(b, 8, .014, .06); } DV.quiet = 1.6; }
  } else {
    if (S.fight) { DV.updateFight(S, home, dt); return; }
    const o = S.o, d = home.clone().sub(S.p), L = d.length(), sp = o ? 5 : 9.5; if (L < sp * dt + .04) { DV.shot = null; if (o) { o.st = 'bag'; o.m.visible = false; DV.bag.push(o); G.sfx.coin(); G.ui.dive(); if (DV.bag.length >= BAG) G.ui.say('full'); } return; } S.p.addScaledVector(d, sp * dt / L);
    if (o) { const w = Math.sin(G.t * 17) * .10 * (1 - clamp(1 - L)); o.pos.copy(S.p).addScaledVector(S.d, .72); o.dir.set(S.d.z + w, w * .6, -S.d.x + w).normalize(); o.v = 1.6; if (Math.random() < dt * 14) DV.bubbles(o.pos, 1, .014, .1); }
  }
};
DV.local = (q, p) => { const dx = p.x - q.x, dz = p.z - q.z, c = Math.cos(q.a), s = Math.sin(q.a); return [dx * c - dz * s, p.y - q.y, dx * s + dz * c]; };
DV.paws = dt => {
  if (!DV.on) return; const c = G.cam, rg = DV.rig, H = DV.hq || (DV.hq = new THREE.Quaternion()); H.slerp(c.quaternion, 1 - Math.exp(-dt * 16)); if (!dt || H.angleTo(c.quaternion) > .5) H.copy(c.quaternion); rg.position.copy(c.position); rg.quaternion.copy(H); rg.updateMatrixWorld(true);
  const S = DV.shot, w = DV.work, st = DV.stroke * TAU, por = G.portrait ? .09 : 0, br = Math.sin(G.t * 1.2) * .008, thr = DV.kick, dr = DV.draw = damp(DV.draw || 0, DV.aim ? 1 : 0, 8, dt), F = S && S.fight, sk = (DV.aim ? DV.spread * .006 : 0) + (F ? F.ten * .009 : 0), jx = Math.sin(G.t * 31) * sk, jy = Math.sin(G.t * 37 + 1) * sk, pl = F && DV.held ? Math.sin(G.t * 9) * .035 : 0; const hr = HOLD.clone().add(V3(-por + jx, br + jy, .03 - thr * .16 + dr * .13 + pl)), a = V3(0, 0, -1);
  let hl = V3(-.25 + por - .15 * w * Math.max(0, Math.sin(st)), -.235 + br * 1.3 + .05 * w * Math.cos(st), -.50 - .10 * w * Math.cos(st) + .12 * w * Math.sin(st)); if (F) hl = V3(.03 - por * .5 + jx, -.245 + jy, -.56 - pl); setArm(1, hr, V3(.30, -.72, .30), V3(.25, .25, -1).normalize(), .2); setArm(0, hl, V3(-.34, -.72, .28), V3(1, .1, 0), .2 + .4 * w * Math.sin(st));
  for (const g of PAW.arm) g.visible = !G.hideHands;
  const sp = DV.sp; if (S) { sp.position.copy(S.p); sp.quaternion.setFromUnitVectors(a, S.d); } else { sp.position.copy(rg.localToWorld(hr.clone().add(V3(0, .012, -.02)))); const aim = rg.localToWorld(V3(0, 0, -5)).sub(sp.position).normalize(); sp.quaternion.setFromUnitVectors(a, aim); }
  DV.cord.visible = !!S; if (S) { const e = S.p.clone().addScaledVector(S.d, F && S.r < .6 ? 0 : -.52), h = rg.localToWorld(hr.clone()), P = DV.cord.geometry.attributes.position, q = V3(), n = V3(), r = V3(); const sag = S.go ? .10 : F ? .05 * (1 - Math.min(1, F.ten * 1.4)) : .02; for (let i = 0; i < 16; i++) { const k = i / 15; q.lerpVectors(h, e, k); const s = Math.sin(k * Math.PI) * sag * S.r * .3; q.y -= s; q.x += Math.sin(k * 14 + G.t * 9) * s * .5; r.subVectors(q, c.position); n.crossVectors(r, _t.subVectors(e, h)).normalize().multiplyScalar(Math.max(.0032, r.length() * .0012)); P.setXYZ(i * 2, q.x + n.x, q.y + n.y, q.z + n.z); P.setXYZ(i * 2 + 1, q.x - n.x, q.y - n.y, q.z - n.z); } P.needsUpdate = true; }
};
