'use strict';
// Casting, waiting, striking, the fight, and the catch.
const FS = G.fishing = { state: 'idle', useRod: false, depth: 1.5, bait: 'worm', steer: 0, lift: 0, pull: 0, tension: 0, zoom: 1, held: false, tries: 0 };
const gear = k => (G.save ? G.save.gear[k] : 0) || 0, mods = () => (G.cat && G.cat.mods) || {};
const POWER = { range: () => 13 + 5.5 * gear('rod'), line: () => 1 + .42 * gear('line'), reel: () => 1.35 * (1 + .27 * gear('reel')) * (mods().reel || 1) };

FS.init = () => {
  const L = []; L.push(tinted(placed(new THREE.SphereGeometry(.05, 16, 8, 0, TAU, 0, Math.PI / 2), 0, 0, 0), '#e23a28')); L.push(tinted(placed(new THREE.SphereGeometry(.05, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2), 0, 0, 0), '#f6f2e6')); L.push(tinted(placed(new THREE.CylinderGeometry(.052, .052, .012, 16), 0, 0, 0), '#2a2320')); L.push(tinted(placed(new THREE.CylinderGeometry(.008, .012, .12, 8), 0, .10, 0), '#ff7a28')); L.push(tinted(placed(new THREE.CylinderGeometry(.010, .006, .07, 8), 0, -.08, 0), '#2a2320'));
  const m = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#fff', emissiveIntensity: 0 }), { key: 'bob', fragHead: 'uniform float uTip;', uniforms: { uTip: FS.uTip = { value: 0 } }, emissive: 'totalEmissiveRadiance=diffuseColor.rgb*uTip;' }); FS.bob = new THREE.Mesh(joined(L), m); FS.bob.layers.set(LAYER.NOREFLECT); FS.bob.castShadow = true; FS.bob.visible = false; G.scene.add(FS.bob); FS.bobP = V3(); FS.bobV = V3(); FS.hook = V3(); FS.end = null;
  // the line: a thin ribbon that always faces you
  const N = FS.N = 40, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); const ix = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); const lm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uT: { value: 0 } }, vertexShader: 'varying float vD; void main(){ vec4 p=viewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float vD; uniform vec3 uAmb,uSunCol; uniform float uT; void main(){ vec3 c=(uAmb*.75+uSunCol*.24+.03); c=mix(c,vec3(1.6,.25,.12),uT); gl_FragColor=vec4(c,.78); }' });
  FS.line = new THREE.Mesh(g, lm); FS.line.frustumCulled = false; FS.line.layers.set(LAYER.CLEAR); FS.line.renderOrder = 15; G.scene.add(FS.line); FS.pts = Array.from({ length: N }, () => V3());
};
FS.reset = () => { if (FS.fish && FS.fish.m && FS.fish.m.parent) FS.fish.m.parent.remove(FS.fish.m); Object.assign(FS, { state: 'idle', useRod: false, fish: null, junk: null, aim: null, end: null, pull: 0, tension: 0, steer: 0, zoom: 1, wait: false, shake: 0, held: false, lift: 0 }); PAW.hold = 0; PAW.charge = 0; if (FS.bob) FS.bob.visible = false; BOAT.lock = false; BOAT.tow = null; };
const go = s => { FS.state = s; FS.t = 0; G.ui && G.ui.state && G.ui.state(s); };
FS.busy = () => FS.state !== 'idle';

// ---- the one button -----------------------------------------------------------------------------
FS.press = () => {
  if (G.dive && (G.dive.on || G.dive.showing)) { if (!G.paused) G.dive.press(); return; }
  if (G.paused || FS.held) return; FS.held = true; FS.heldT = 0; const s = FS.state;
  if (s === 'idle') { if (G.pilot) G.pilot.stop(); FS.useRod = true; BOAT.lock = true; PAW.charge = 0; go('charge'); FS.pow = 0; }
  else if (s === 'nibble') { FS.spook('early'); }
  else if (s === 'bite') FS.strike();
  else if (s === 'show') G.ui.closeCatch && G.ui.closeCatch();
};
FS.release = () => { if (G.dive && G.dive.held) { G.dive.release(); return; } const was = FS.held; FS.held = false; if (!was) return; if (FS.state === 'charge') { if (PAW.rod < .5 && FS.t < .25) FS.pow = Math.max(FS.pow, .25); FS.throwLine(); } else if (FS.state === 'wait' && FS.heldT < .28) { FS.twitch = 3; FS.bobV.y -= .5; ring(FS.bobP.x, FS.bobP.z, .5); G.sfx.tick(); PAW.lift = Math.min(1, PAW.lift + .4); } };
FS.cancel = () => { if (FS.state === 'charge') { FS.held = false; FS.stow(); } };
FS.stow = () => { if (G.dive) G.dive.stop(); FS.reset(); go('idle'); };

FS.throwLine = () => {
  PAW.cast = 1; PAW.charge = 0; go('fly'); G.sfx.whoosh(); const R = lerp(4, POWER.range(), Math.pow(FS.pow, 1.1)), yaw = BOAT.yaw + G.look.yaw, v = Math.sqrt(R * 9.8 / Math.sin(1.25)) * .93; FS.launch = .16; FS.lv = V3(-Math.sin(yaw) * Math.cos(.62) * v, Math.sin(.62) * v, -Math.cos(yaw) * Math.cos(.62) * v); FS.bob.visible = true;
};
FS.spook = why => { if (FS.fish && FS.fish.st !== 'roam') { FI.scare(FS.fish, FS.bobP.x, FS.bobP.z); } FS.fish = null; go('wait'); FS.lure = rand(3, 6); G.ui.say(why); G.sfx.tick(); };
FS.strike = () => {
  const o = FS.fish; go('fight'); FS.fight = { run: 1, side: Math.random() < .5 ? -1 : 1, t: rand(1, 1.8), st: 1, over: 0, D: Math.hypot(FS.bobP.x - BOAT.pos.x, FS.bobP.z - BOAT.pos.z), a: Math.atan2(FS.bobP.x - BOAT.pos.x, FS.bobP.z - BOAT.pos.z), y: -FS.hookD, jump: 0, jt: rand(2, 4), str: 0, dash: 0, time: 0 };
  FS.kick = 1; if (o) { o.st = 'fight'; FS.fight.str = o.f.str * (.65 + .5 * (o.cm - o.f.cm[0]) / (o.f.cm[1] - o.f.cm[0] || 1)); FS.fight.jumper = o.f.jump || 0; } else { FS.fight.str = .12; FS.fight.junk = 1; FS.fight.run = 0; } FS.tension = .35; ring(FS.bobP.x, FS.bobP.z, 1.4); FX.splash(FS.bobP.x, FS.bobP.z, .35); G.sfx.strike(); G.buzz && G.buzz(40); G.ui.say('hooked');
};
FS.lose = why => { const o = FS.fish; if (o) { o.st = 'flee'; FI.scare(o, BOAT.pos.x, BOAT.pos.z); } FS.fish = null; BOAT.tow = null; if (why === 'snap') { G.sfx.snap(); FS.kick = 1.4; } FS.bob.visible = false; FS.stow(); G.ui.say(why); };

FS.update = dt => {
  FS.t = (FS.t || 0) + dt; if (FS.held) FS.heldT += dt; FS.kick = damp(FS.kick || 0, 0, 5, dt); const s = FS.state, B = FS.bobP; FS.shake = 0; FS.wait = s === 'wait' || s === 'nibble' || s === 'bite'; let reel = 0, zoom = 1; FS.aim = null; FS.lift = 0; FS.pull = 0;
  FS.steer = damp(FS.steer, s === 'fight' ? clamp(G.input ? G.input.steer : 0, -1, 1) : 0, 7, dt);
  if (s === 'charge') { FS.pow = clamp(FS.t < .12 ? 0 : .5 - .5 * Math.cos((FS.t - .12) * 2.5)); PAW.charge = damp(PAW.charge, .35 + .65 * FS.pow, 9, dt); }
  if (s === 'fly') {
    if (FS.launch > 0) { FS.launch -= dt; if (PAW.tipW) B.copy(PAW.tipW); if (FS.launch <= 0) { FS.bobV.copy(FS.lv); B.copy(BOAT.group.localToWorld(EYE.clone().add(V3(.15, .75, -1.3).applyAxisAngle(V3(0, 1, 0), G.look.yaw)))); } }
    else { FS.bobV.y -= 9.8 * dt; B.addScaledVector(FS.bobV, dt); FS.aim = V3(B.x, Math.min(B.y, 1), B.z); const h = TER.h(B.x, B.z), ice = TER.ice(B.x, B.z) > .46, land = h > -.05 || ice || !!(G.dock && G.dock.solid && B.y < .6 && Math.hypot(...nearest(G.dock.solid, B.x, B.z).map((v, i) => v - [B.x, B.z][i])) < G.dock.solid.r) || (G.floes || []).some(f => Math.hypot(f.x - B.x, f.z - B.z) < f.r) || (G.boulders || []).some(b => Math.hypot(b.x - B.x, b.z - B.z) < b.r * .95 && B.y < .5); if (B.y < Math.max(0, h) || land && B.y < .5 && B.y > -.5 && h < 0 && !ice) { if (land) { G.sfx.knock(.5); FS.stow(); G.ui.say(ice ? 'ice' : 'land'); return; } B.y = 0; FS.bobV.set(0, -1.2, 0); FX.splash(B.x, B.z, .28); G.sfx.plop(.8); FS.hookD = .1; FS.lure = rand(1.2, 3.5); FS.idle = 0; FS.fish = null; FS.catchable = 0; go('wait'); for (const o of FI.list) if (o.st === 'roam' && Math.hypot(o.pos.x - B.x, o.pos.z - B.z) < 1.2 && o.pos.y > -1.5) FI.scare(o, B.x, B.z); } }
  }
  if (FS.wait) {
    zoom = s === 'wait' ? .80 : .66; FS.aim = V3(B.x, 0, B.z); const bed = TER.depth(B.x, B.z), want = Math.min(FS.depth, Math.max(.2, bed - .08)); FS.bottom = bed; FS.onBed = FS.depth > bed - .1; FS.hookD = FS.hookD < want ? Math.min(want, FS.hookD + dt * 1.7) : damp(FS.hookD, want, 2, dt); FS.hook.set(B.x, -FS.hookD, B.z); flowAt(B.x, B.z, _fl); B.x += _fl.x * dt * .35; B.z += _fl.z * dt * .35; FS.twitch = Math.max(0, (FS.twitch || 0) - dt);
    let dip = 0; const dist = Math.hypot(B.x - BOAT.pos.x, B.z - BOAT.pos.z);
    if (s === 'wait') {
      if (FS.held && FS.heldT > .28) { reel = 1; const k = 1.7 * POWER.reel() * dt / Math.max(dist, .1); B.x += (BOAT.pos.x - B.x) * k; B.z += (BOAT.pos.z - B.z) * k; FS.twitch = 1.5; if (dist < 2.7) { G.sfx.plop(.3); FS.held = false; FS.stow(); return; } if (Math.random() < dt * 4) ring(B.x, B.z, .35); } else FS.idle += dt;
      if (TER.depth(B.x, B.z) < .25) { FS.stow(); G.ui.say('land'); return; }
      FS.lure -= dt; const nb = G.BAITS.findIndex(q => q.id === FS.bait);
      if (FS.fish) { const o = FS.fish; o.t = 9; const L = FI.steer(o, B.x, -FS.hookD, B.z, .95 + .35 * o.len + (FS.bait === 'spoon' ? .5 : 0), dt, 3); FS.chase += dt; if (L < .28 + o.len * .55) { o.st = 'nib'; FS.nibs = o.f.str > .6 ? Math.floor(rand(1, 3)) : Math.floor(rand(1, 4)); FS.nt = .25; go('nibble'); } else if (FS.chase > 16) { o.st = 'roam'; FS.fish = null; } }
      else if (FS.lure < 0) {
        FS.lure = .6; const R = 5.5 * (mods().notice || 1) + FS.idle * .22; let best = null, bw = 0; for (const o of FI.list) { if (o.st !== 'roam') continue; const d = Math.hypot(o.pos.x - B.x, o.pos.z - B.z), dy = Math.abs(o.pos.y + FS.hookD); if (d > R || dy > 2.2 + d * .12) continue; let w = o.f.b[nb] * o.f.t[G.place.indoor ? 0 : timeOf()] * (1 - d / R * .6) * (FS.bait === 'spoon' ? (FS.twitch > 0 ? 1.8 : .5) : 1) * (.4 + rand(.6)); if (w > bw) { bw = w; best = o; } }
        if (best && Math.random() < clamp(bw * .75)) { FS.fish = best; best.st = 'come'; best.lead = null; FS.chase = 0; } else if (FS.idle > (FS.tries < 1 ? 2 : 6)) { FS.idle = 2; if (FS.onBed && Math.random() < .07 && !G.place.indoor && G.save && G.save.total > 3) { FS.junk = pick(G.JUNK); go('bite'); FS.win = 2; dip = 1; } else { const o = FI.invite(FS.hook, FS.bait); if (o) { FS.fish = o; o.st = 'come'; FS.chase = 0; } } }
      }
    } else if (s === 'nibble') {
      const o = FS.fish; o.t = 9; const a = G.t * 1.3 + o.seed; FI.steer(o, B.x + Math.cos(a) * .3 * (1 + o.len), -FS.hookD - .02, B.z + Math.sin(a) * .3 * (1 + o.len), .45, dt, 4); FS.nt -= dt; if (FS.nt < 0) { if (FS.nibs-- > 0) { FS.nt = rand(.5, 1.25); FS.dip = 1; ring(B.x, B.z, .45); G.sfx.nib(); G.buzz && G.buzz(12); } else { go('bite'); FS.win = lerp(1.55, 1.05, clamp(o.f.str)) + (FS.tries < 2 ? 1 : 0); ring(B.x, B.z, 1.1); FX.drops(V3(B.x, .05, B.z), 8, .8); G.sfx.bite(); G.buzz && G.buzz([40, 30, 40]); } }
    } else { // bite
      dip = 1; const o = FS.fish; if (o) { o.pos.lerp(FS.hook, 1 - Math.exp(-dt * 6)); FS.hookD += dt * .25; } FS.win -= dt; if (Math.random() < dt * 5) ring(B.x, B.z, .6); if (FS.win < 0) { FS.junk = null; FS.spook('late'); }
    }
    FS.dip = damp(FS.dip || 0, 0, 6, dt); const wy = waveY(B.x, B.z), target = wy + .015 - FS.dip * .09 - dip * (.24 + .05 * Math.sin(G.t * 19)); FS.bobV.y += (target - B.y) * 90 * dt; FS.bobV.y *= Math.exp(-dt * 7); B.y += FS.bobV.y * dt; FS.end = B; FS.pull = dip * .35 + FS.dip * .15; if (!FS.wait || FS.state === 'idle') return;
  }
  if (s === 'fight') { FS.updateFight(dt); if (FS.state !== 'fight') return; reel = FS.reeling ? 1 : 0; zoom = .74; }
  if (s === 'land') FS.updateLand(dt); if (s === 'show') FS.updateShow(dt);
  FS.zoom = damp(FS.zoom, zoom, 2, dt); PAW.reelV = damp(PAW.reelV || 0, reel * 9 * (FS.state === 'fight' ? 1 - FS.tension * .5 : 1) - (FS.drag || 0) * 7, 8, dt); FS.reelNow = reel; FS.drag = 0; PAW.hold = damp(PAW.hold, FS.state === 'show' || FS.state === 'land' && FS.t > .35 ? 1 : 0, 7, dt);
  FS.bob.position.copy(B); const cd = B.distanceTo(G.cam.position); FS.bob.scale.setScalar(clamp(cd * .21, .8, 4.6)); FS.bob.rotation.set(Math.sin(G.t * 1.7) * .1 + (FS.dip || 0) * .5, 0, Math.cos(G.t * 1.4) * .1); FS.uTip.value = (G.night || 0) * .9 * (G.place.indoor ? .6 : 1) + (s === 'bite' ? .6 : 0);
};

FS.updateFight = dt => {
  const F = FS.fight, o = FS.fish, B = FS.bobP, b = BOAT.pos; F.time += dt; F.t -= dt; const m = mods(), str = F.str / POWER.line(); FS.reeling = FS.held;
  if (F.t < 0) { F.run = F.run ? 0 : 1; if (F.run) { F.side = Math.random() < .68 ? -F.side : F.side; F.t = rand(1.3, 2.6) * (.7 + .5 * F.str) * (.5 + .5 * F.st); G.sfx.swirl(); FX.drops(V3(B.x, .04, B.z), 10, 1.1); ring(B.x, B.z, 1.5); } else F.t = rand(1.3, 2.5) * (1.5 - .5 * F.st) * (1.25 - .35 * F.str); if (F.junk) F.run = 0; }
  const f = F.str * (.4 + .6 * F.st), run = F.run ? 1 : 0, along = FS.steer * F.side, good = clamp(-along), bad = clamp(along); // leaning against the run tires the fish
  let want = .14 + (FS.reeling ? .26 + .30 * str + (run ? .62 * f / POWER.line() + .14 : 0) : 0) + run * f * .30 / POWER.line() + run * (bad * .20 - good * .10 * (1 - f * .3)) + (F.jump > 0 && FS.reeling ? .45 : 0) + F.dash * .22; if (run && FS.reeling && f < .16) want *= .8; want *= FS.reeling ? (m.tension || 1) * .6 + .4 * 1 : 1;
  FS.tension = damp(FS.tension, clamp(want, 0, 1.35), want > FS.tension ? 1.9 * (m.tension || 1) : 3.6, dt); F.over = FS.tension > 1 ? F.over + dt : Math.max(0, F.over - dt * 2); if (F.over > .55) { FS.lose('snap'); return; }
  const rp = 1 + .16 * gear('rod'); F.st = clamp(F.st - dt * rp * (run ? .045 + good * .14 : FS.reeling ? .075 : 0) / (.34 + 2.5 * Math.pow(F.str, 1.5)) + (run || FS.reeling ? 0 : dt * .015), 0, 1); F.dash = Math.max(0, F.dash - dt);
  // distance
  let v = 0; if (FS.reeling) v -= POWER.reel() * (run ? Math.max(.05, .75 - f * 1.1) : 1.25 - f * .45) * (1.08 - .42 * Math.min(1, F.str)); if (run) { const out = (.5 + 2.3 * f + (F.dash > 0 ? 2.4 : 0)) * (FS.reeling ? .5 : 1) * (1 - good * .35); v += out; if (!FS.reeling) FS.drag = out; } F.D += v * dt; F.a += F.side * run * dt * (.35 + .9 * f) * (3.5 / Math.max(3.5, F.D * .55)) * (1 - good * .55); F.a -= FS.steer * dt * .10 * (1 - run);
  if (F.D > 46 + gear('line') * 6) { FS.lose('out'); return; }
  let x = b.x + Math.sin(F.a) * F.D, z = b.z + Math.cos(F.a) * F.D; if (TER.depth(x, z) < .5 || TER.ice(x, z) > .5) { F.side *= -1; F.a += F.side * dt * 1.2; F.D = Math.max(2.4, F.D - dt * 2.2); x = b.x + Math.sin(F.a) * F.D; z = b.z + Math.cos(F.a) * F.D; }
  const deep = Math.max(.25, TER.depth(x, z) - .15), wy = F.jump > 0 ? 0 : -Math.min(deep, .18 + (run ? .5 + 1.2 * F.st : .25 + 1.6 * F.st * F.st) * clamp(F.D / 9, .15, 1) * (1 + F.str)); F.y = damp(F.y, wy, 1.7, dt);
  // leaping clear of the water
  F.jt -= dt; if (F.jumper && F.jt < 0 && run && F.jump <= 0 && F.D > 5 && F.st > .15) { F.jt = rand(3.5, 8) / F.jumper; if (Math.random() < .75) { F.jump = .95; F.jv = 4.2 + rand(1); F.jy = 0; FX.splash(x, z, .5 + o.len); G.sfx.splash(clamp(.4 + o.len * .6)); G.ui.say('jump'); } }
  let py = F.y; if (F.jump > 0) { F.jv -= 9.8 * dt; F.jy += F.jv * dt; py = F.jy; if (F.jy < 0) { F.jump = 0; F.y = -.4; FX.splash(x, z, .7 + o.len); G.sfx.splash(clamp(.5 + o.len * .6)); } }
  B.set(x, py, z); FS.end = B; FS.aim = V3(x, clamp(py, -.3, .8), z); FS.pull = .25 + FS.tension * .85; FS.shake = run * (.4 + f); FS.lift = clamp((FS.reeling ? .25 : .5) + .25 * Math.sin(F.time * 1.8) * (FS.reeling ? 1 : 0)); FS.bob.visible = false;
  if (o) { const mv = _t.set(x - o.pos.x, py - o.pos.y, z - o.pos.z); o.pos.set(x, py, z); const face = run ? V3(Math.sin(F.a) * .6 + Math.cos(F.a) * F.side, F.jump > 0 ? F.jv * .35 : -.05, Math.cos(F.a) * .6 - Math.sin(F.a) * F.side).normalize() : V3(-Math.sin(F.a), .05, -Math.cos(F.a)); o.dir.lerp(face, 1 - Math.exp(-dt * 5)).normalize(); o.v = run ? 1.6 + f * 2 : .5; if (F.jump > 0) { o.m.rotation.z = Math.sin(F.time * 9) * .9; } if (py > -.35 && Math.random() < dt * (run ? 9 : 2)) { ring(x, z, .9); FX.drops(V3(x, .04, z), 3, .8); } }
  // a big fish pulls the boat along
  const pullB = clamp((f - .25) * 1.5) * run * FS.tension; BOAT.tow = pullB > .02 ? V3(Math.sin(F.a), 0, Math.cos(F.a)).multiplyScalar(pullB * .55) : null; if (pullB > .02) BOAT.yawV += clamp(wrapA(F.a + Math.PI - BOAT.yaw), -1, 1) * pullB * .16 * dt;
  if (F.D < 2.5) { if (F.st > .30 && !F.junk && F.str > .15) { F.run = 1; F.t = rand(1.6, 2.8); F.D = 2.7; F.dash = 1.8; FX.splash(x, z, .8); G.sfx.splash(.7); G.ui.say('dash'); F.st -= .12; } else { BOAT.tow = null; FS.from = B.clone(); FX.splash(x, z, .5 + (o ? Math.min(o.len, 1.6) : .3)); G.sfx.splash(.8); if (o) o.st = 'held'; else { FS.jm = junkMesh(FS.junk); FS.jm.scale.setScalar(FS.junk.cm[0] / 100); G.world.add(FS.jm); } go('land'); FS.tension = 0; G.ui.say(''); } }
};
FS.heldAt = () => { const o = FS.fish, L = o ? o.len : FS.junk.cm[0] / 100, show = clamp(L, .24, o && o.f.legend ? 1.9 : 1.05), k = show / L, dist = .62 + Math.min(show, 1.5) * .62, f = V3(-Math.sin(PAW.by) , 0, -Math.cos(PAW.by)); FS.heldK = k; const p = EYE.clone().addScaledVector(f, dist); p.y += -.10 - show * .04; if (!G.portrait) p.addScaledVector(V3(Math.cos(PAW.by), 0, -Math.sin(PAW.by)), .06 + show * .05); FS.heldL = p.clone(); return BOAT.group.localToWorld(p); };
FS.updateLand = dt => { const o = FS.fish, k = sstep(0, .75, FS.t), p = FS.heldAt(); const mesh = o ? o.m : FS.jm; mesh.visible = true; mesh.position.lerpVectors(FS.from, p, k); mesh.position.y += Math.sin(k * Math.PI) * .55; mesh.scale.setScalar(lerp(o ? o.len : FS.junk.cm[0] / 100, (o ? o.len : FS.junk.cm[0] / 100) * FS.heldK, k)); mesh.rotation.set(Math.sin(FS.t * 9) * .4 * (1 - k), BOAT.yaw + PAW.by + (o && o.f.legend ? -1 : 1) * Math.PI / 2 + (1 - k) * 2, 0, 'YXZ'); if (o) { o.m.userData.u.uSw.value += dt * 22; o.m.userData.u.uAm.value = 1.3; } if (Math.random() < dt * 26) FX.add(mesh.position.x, mesh.position.y - .04, mesh.position.z, 0, 0, 0, .014, .9); FS.aim = p; FS.end = FS.from.lerp(mesh.position, .5) && mesh.position.clone(); if (FS.t > .85) { go('show'); FS.kick = 0; const rec = G.catchFish ? G.catchFish(o, FS.junk) : null; G.sfx.catch(o ? o.f.rare < .2 : false); G.ui.showCatch && G.ui.showCatch(rec); } };
FS.updateShow = dt => { const o = FS.fish, p = FS.heldAt(), mesh = o ? o.m : FS.jm; mesh.position.copy(p); mesh.position.y += Math.sin(G.t * 2.1) * .006; const flop = o ? Math.pow(Math.max(0, Math.sin(G.t * 1.1 + 1)), 8) : 0; mesh.scale.setScalar((o ? o.len : FS.junk.cm[0] / 100) * FS.heldK); mesh.rotation.set(.05 * Math.sin(G.t * 1.3) + flop * .12 * Math.sin(G.t * 30), BOAT.yaw + PAW.by + (o && o.f.legend ? -1 : 1) * Math.PI / 2 + Math.sin(G.t * .55) * (o && o.f.legend ? .22 : .42), .12, 'YXZ'); if (o) { const u = o.m.userData.u; u.uSw.value += dt * (3 + flop * 26); u.uAm.value = .35 + flop * .9; } FS.aim = V3(p.x, p.y + (G.portrait ? -.24 : .07), p.z); FS.end = mesh.position; if (Math.random() < dt * 5) FX.add(p.x + rand(-.1, .1), p.y - .06, p.z + rand(-.1, .1), 0, 0, 0, .012, .9); };
FS.finish = () => { const o = FS.fish; if (o) { G.sfx.splash(.35); const w = BOAT.group.localToWorld(V3(1.3, 0, .2)); FX.splash(w.x, w.z, .5); FI.remove(o); } else if (FS.jm) { G.world.remove(FS.jm); FS.jm = null; } FS.fish = FS.junk = null; FS.stow(); };

// draw the line after the paws have moved
FS.after = dt => {
  const on = FS.useRod && PAW.tipW, L = FS.line; L.visible = !!on; if (!on) return; const N = FS.N, P = FS.pts, G0 = 6, tip = PAW.tipW, rg = PAW.rodG; if (FS.state === 'charge' || (FS.state === 'fly' && FS.launch > 0)) { FS.bob.visible = true; const w = Math.sin(G.t * 3) * .04; FS.bobP.set(tip.x + w, tip.y - .32, tip.z); FS.bob.position.copy(FS.bobP); FS.bob.scale.setScalar(.7); }
  const e = FS.state === 'charge' || FS.state === 'fly' ? FS.bobP : FS.end || FS.bobP, end = V3(e.x, e.y + (FS.wait ? .10 * FS.bob.scale.x : 0), e.z);
  if (FS.state === 'fight' && FS.fish) { const o = FS.fish; end.copy(o.pos).addScaledVector(o.dir, o.len * .5); } if ((FS.state === 'show' || FS.state === 'land') && FS.fish) { FS.fish.m.updateMatrixWorld(true); end.set(0, 0, -.5).applyMatrix4(FS.fish.m.matrixWorld); }
  for (let i = 0; i < G0; i++) { const g = PAW.guides[i]; P[i].copy(rg.localToWorld(g.position.clone())); } P[G0 - 1].copy(tip); const d = tip.distanceTo(end), sag = (FS.state === 'fight' ? .015 * (1 - FS.tension) : FS.state === 'fly' ? .05 : FS.state === 'charge' ? 0 : FS.reelNow ? .012 : .04) * d; for (let i = G0; i < N; i++) { const k = (i - G0 + 1) / (N - G0); P[i].lerpVectors(tip, end, k); P[i].y -= Math.sin(k * Math.PI * .92) * sag; if (FS.state !== 'fight') P[i].y = Math.max(P[i].y, FS.wait ? .012 : -9); if (FS.state === 'fight' && FS.tension > .75) P[i].addScalar(Math.sin(G.t * 90 + i * 2) * .004 * k * (1 - k) * 4); }
  const pa = L.geometry.attributes.position, c = G.cam.position, T = V3(), S = V3(), px = 2 * Math.tan(G.cam.fov * Math.PI / 360) / G.H; for (let i = 0; i < N; i++) { T.subVectors(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)]); S.subVectors(P[i], c); const w = Math.max(.0011, S.length() * px * .75); S.cross(T).normalize().multiplyScalar(w); pa.setXYZ(i * 2, P[i].x + S.x, P[i].y + S.y, P[i].z + S.z); pa.setXYZ(i * 2 + 1, P[i].x - S.x, P[i].y - S.y, P[i].z - S.z); } pa.needsUpdate = true; L.material.uniforms.uT.value = FS.state === 'fight' ? sstep(.72, 1, FS.tension) : 0;
};
