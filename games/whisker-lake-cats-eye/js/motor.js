'use strict';
// Motors for the boat, bought with shells. Faster than the paddle, but the noise scares fish near the boat.
G.MOTORS = [ // v: top speed in m/s (a paddle gives about 1.5), noise: how far fish hear it
  { id: 'hum', n: ['Little Hummer', 'มอเตอร์จิ๋วเสียงหึ่ง'], cost: 180, v: 2.7, acc: 1.1, noise: .3, d: ['A small electric motor. Nearly twice as fast as paddling, and quiet.', 'มอเตอร์ไฟฟ้าตัวเล็ก เร็วกว่าพายเกือบ 2 เท่า และเสียงเบา'] },
  { id: 'red', n: ['Red Outboard', 'เครื่องท้ายเรือสีแดง'], cost: 600, v: 4.2, acc: .95, noise: 1, d: ['Put-put-put! Crosses the lake in no time.', 'ปุดๆๆ ข้ามทะเลสาบได้ในพริบตา'] },
  { id: 'storm', n: ['Storm Engine', 'เครื่องยนต์พายุ'], cost: 1500, v: 6.2, acc: .9, noise: 1.35, d: ['The fastest boat of all the Clans. Hold on to your whiskers!', 'เร็วที่สุดในทุกเผ่า จับหนวดไว้ให้ดี!'] }
];
const MT = G.motor = { m: null, thr: 0, rud: 0, hold: 0, spin: 0, loud: 0 };
MT.pick = () => { const S = G.save; MT.m = S && G.MOTORS.find(q => q.id === S.motor && (S.motors || []).includes(q.id)) || null; if (MT.models) for (const k in MT.models) MT.models[k].visible = !!MT.m && k === MT.m.id; return MT.m; };
MT.on = () => !!MT.m && G.save.motorOn !== false;
MT.top = () => MT.m.v * (1 + .5 * (((G.cat && G.cat.mods.boat) || 1) - 1));
MT.toggle = v => { if (!MT.m || G.dive.on) return; const o = v === undefined ? !MT.on() : v; G.save.motorOn = o; if (o) G.sfx.engine(MT.m.id); else G.sfx.engineOff(MT.m.id); };

// ---- what it looks like: on the stern, turning with the tiller ----
MT.init = () => {
  const g = MT.group = new THREE.Group(); g.position.set(0, .47, 2.27); BOAT.group.add(g); MT.models = {}; const mat = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .1, envMapIntensity: .9 }), { key: 'motor', noFog: true });
  for (const q of G.MOTORS) {
    const P = [], add = (geo, c, sh) => P.push(tinted(geo, c, sh)), G1 = new THREE.Group(), id = q.id, big = id === 'storm' ? 1.22 : id === 'red' ? 1 : .8, steel = '#aeb8bd', dark = '#23272a', body = { hum: '#2f5d52', red: '#b5281c', storm: '#1d2f55' }[id], trim = { hum: '#e8d9a8', red: '#f3ead6', storm: '#ffc83a' }[id];
    const w = .115 * big, h = .135 * big, d = .165 * big, cy = .20 * big, cz = .10;
    { const c = meshFrom(p => { const y = p[1] + p[2] * .16; return (Math.pow(Math.pow(Math.abs(p[0]) / w, 3.2) + Math.pow(Math.abs(y) / h, 3.2) + Math.pow(Math.abs(p[2]) / d, 3.2), 1 / 3.2) - 1) * w; }, [-w * 1.2, -h * 1.45, -d * 1.2], [w * 1.2, h * 1.45, d * 1.2], .019), A = hex(body), B = hex(trim), K = hex(dark); const co = new THREE.Mesh(colorize(c, (x, y, z) => { const v = (y + z * .16) / h; return v < -.62 ? K.clone() : Math.abs(v - (id === 'storm' ? z / d * .5 : -.12)) < (id === 'hum' ? .10 : .13) ? B.clone() : A.clone().multiplyScalar(.85 + .25 * v); }), mat); co.position.set(0, cy, cz); co.castShadow = true; G1.add(co); }
    if (id !== 'hum') { add(placed(new THREE.CylinderGeometry(.018, .022, .03, 10), .05, cy + h * .98, cz - .02), dark); add(placed(new THREE.BoxGeometry(.055, .018, .018), 0, cy + .02, cz - d - .012), '#e9e2cc'); } // cap and starter handle
    if (id === 'storm') for (const s of [-1, 1]) { add(tubeGeo([V3(s * w * .9, cy - .05, cz + .06), V3(s * (w + .05), cy - .02, cz + .10), V3(s * (w + .055), cy + .10, cz + .17)], [.016, .017, .02], 9), '#dfe6ea'); }
    const paw = (x, y, r) => add(placed(new THREE.SphereGeometry(r, 10, 8).scale(1, 1, .35), x, cy + .035 + y * big, cz + d * .985), trim); if (id !== 'hum') { paw(0, 0, .030 * big); for (const [x, y] of [[-.038, .028], [-.014, .048], [.014, .048], [.038, .028]]) paw(x * big, y, .012 * big); } // the Clan's paw print, on the back
    add(placed(new THREE.BoxGeometry(.15, .06, .09), 0, .035, -.03), dark); for (const s of [-1, 1]) { add(placed(new THREE.BoxGeometry(.028, .20, .05), s * .055, -.05, -.095), steel); add(placed(new THREE.CylinderGeometry(.009, .009, .07, 8), s * .055, -.10, -.14, Math.PI / 2), steel); } // clamps on the stern board
    add(tubeGeo([V3(0, .05, .10), V3(0, -.62 * Math.min(1, big), .115)], [.034 * big, .026 * big], 10), id === 'hum' ? steel : body); const py = -.64 * Math.min(1, big); add(placed(new THREE.SphereGeometry(1, 14, 10).scale(.036 * big, .036 * big, .115 * big), 0, py, .125), id === 'hum' ? dark : body); if (id !== 'hum') { add(placed(new THREE.BoxGeometry(.15 * big, .008, .17 * big), 0, py + .13, .15), body); add(placed(new THREE.BoxGeometry(.01, .13, .07), 0, py - .07, .11), body); }
    add(tubeGeo([V3(0, .10, 0), V3(.05, .145, -.14), V3(.19, .15, -.38), V3(.27, .14, -.60)], [.014, .013, .013, .013], 8), steel); add(tubeGeo([V3(.225, .147, -.475), V3(.285, .138, -.645)], .021, 10), dark, (x, y, z) => .8 + .4 * (Math.round(z * 90) % 2 ? 1 : 0)); // tiller
    const o = new THREE.Mesh(joined(P), mat); o.castShadow = true; o.receiveShadow = true; G1.add(o);
    const R = [], n = id === 'storm' ? 4 : 3; for (let i = 0; i < n; i++) { const b = new THREE.SphereGeometry(1, 10, 8).scale(.026 * big, .058 * big, .007); b.rotateY(.6); b.translate(0, .062 * big, 0); b.rotateZ(i / n * TAU); R.push(tinted(b, id === 'storm' ? '#ffd35a' : '#c9ced0')); } R.push(tinted(placed(new THREE.ConeGeometry(.02 * big, .06, 10), 0, 0, .02, Math.PI / 2), dark)); const pr = new THREE.Mesh(joined(R), mat); pr.position.set(0, py, .125 + .13 * big); G1.add(pr); G1.userData.prop = pr; G1.traverse(k => k.layers.set(LAYER.NOREFLECT)); G1.visible = false; g.add(G1); MT.models[id] = G1;
  }
  MT.pick();
};

// ---- driving; called by updateBoat in place of the paddle ----
MT.drive = (B, f, wantF, wantT, dt) => {
  const m = MT.m, top = MT.top(); MT.thr = damp(MT.thr, clamp(wantF, -.45, 1), 4, dt); MT.rud = damp(MT.rud, wantT, 6, dt); const al = B.vel.dot(f), _s = _r.set(-f.z, 0, f.x), sl = B.vel.dot(_s) * Math.exp(-dt * 2.6); let a = al, th = MT.thr; if (Math.abs(th) < .06 && Math.abs(wantT) > .15) th = .13;
  if (Math.abs(th) > .05) { const w = th * top * (1 - .18 * Math.abs(MT.rud)); a += (w - a) * (1 - Math.exp(-dt * m.acc * (w < a ? .8 : 1))); } else a *= Math.exp(-dt * (.36 + Math.abs(a) * .13));
  B.vel.copy(f).multiplyScalar(a).addScaledVector(_s, sl); const yw = -MT.rud * (.42 + .46 * clamp(Math.abs(a) / 2.2)) * (a < -.15 ? -1 : 1); B.yawV += (yw - B.yawV) * (1 - Math.exp(-dt * (Math.abs(MT.rud) > .05 ? 3 : 2)));
};
MT.update = dt => {
  const B = BOAT, on = MT.on() && !B.lock && !G.titleOn; if (!on) { MT.thr = damp(MT.thr, 0, 5, dt); MT.rud = damp(MT.rud, 0, 4, dt); } MT.hold = damp(MT.hold, on ? 1 : 0, 5, dt); const thr = Math.abs(MT.thr); MT.loud = on ? damp(MT.loud, .16 + .84 * Math.max(thr, B.speed / (MT.m ? MT.top() : 9) * .6), 4, dt) : damp(MT.loud, 0, 5, dt);
  if (!MT.m || !MT.group) return; const o = MT.models[MT.m.id]; MT.group.rotation.y = MT.rud * .55; MT.group.position.y = .47 + (MT.m.id === 'hum' ? 0 : Math.sin(G.t * 53) * .0016 * MT.loud); MT.spin += dt * (on ? 9 + 46 * thr : 0) * (MT.thr < -.02 ? -1 : 1); o.userData.prop.rotation.z = MT.spin;
  const v = B.vel.dot(fwd(B.yaw)); if (v > 2.4 && on) { const k = clamp((v - 2.2) / 3.6); for (let i = 0; i < 2; i++) if (Math.random() < dt * 60 * (.25 + k)) { const s = Math.random() < .5 ? -1 : 1, p = B.group.localToWorld(V3(s * rand(.42, .66), 0, rand(-1.75, -.7))), q = B.group.localToWorld(V3(s * 1.9, 0, -.4)).sub(p).normalize(); FX.add(p.x, .05, p.z, B.vel.x * .55 + q.x * rand(.7, 1.8), rand(.7, 2.1) * (.5 + k), B.vel.z * .55 + q.z * rand(.7, 1.8), rand(.012, .036), rand(.35, .8)); if (Math.random() < .25 * k) FX.add(p.x, .12, p.z, B.vel.x * .5 + q.x, .8, B.vel.z * .5 + q.z, rand(.10, .2), .6, 1); } } // spray from the bow
  if (on && thr > .25) { MT.wt = (MT.wt || 0) - dt * (1 + thr * 2); if (MT.wt < 0) { MT.wt = .9; const p = B.group.localToWorld(V3(rand(-.2, .2), 0, 2.7)); ring(p.x, p.z, .6 + .5 * thr); } if (Math.random() < dt * 26 * thr) { const p = B.group.localToWorld(V3(rand(-.12, .12), 0, 2.6)), b = fwd(B.yaw); FX.add(p.x, .04, p.z, -b.x * rand(.2, .9) + rand(-.4, .4), rand(.4, 1.3) * thr, -b.z * rand(.2, .9) + rand(-.4, .4), rand(.012, .03), rand(.3, .6)); } }
};
MT.scares = () => MT.on() && !BOAT.lock ? MT.loud * MT.m.noise * clamp(BOAT.speed / 1.2) : 0; // 0 when gliding slowly with the motor off
