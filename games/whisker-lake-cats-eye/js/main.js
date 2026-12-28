'use strict';
// Start-up, looking around, travelling between places, and the main loop.
G.look = { yaw: 0, pitch: -.10, ty: 0, tp: -.10, idle: 9 };
G.opt = { calm: false };

function clearWorld() {
  if (!G.world) return; G.scene.remove(G.world); const keep = new Set(); for (const k in PL.cache) { const o = PL.cache[k]; o.shapes.forEach(s => { keep.add(s.trunk); keep.add(s.leaf); }); keep.add(o.leafMat); keep.add(o.trunkMat); keep.add(o.farMat); }
  if (PL.wood) keep.add(PL.wood);
  G.world.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); if (o.material && !keep.has(o.material)) o.material.dispose(); });
}
function loadPlace(id) {
  if (G.dive) G.dive.stop();
  const P = G.PLACES.find(p => p.id === id) || G.PLACES[0]; clearWorld(); G.place = P; G.world = new THREE.Group(); G.scene.add(G.world); G.glows = null; TER.lights = null; TER.rockM = null; G.floes = null; G.boulders = []; G.solids = []; G.bridge = G.dock = G.falls = null; PL.trees = null; PL.patch = []; PL.lily = [];
  U.uWaterTint.value.set(P.water); U.uAbsorb.value.set(...P.absorb); U.uWind.value = P.wind; G.rain = G.rainTo = 0; G.hour = P.hour;
  buildTerrain(); let [x, z, yaw] = P.start; if (TER.riverX && P.current) x += TER.riverX(z); if (!TER.free(x, z)) for (let q = 1; q < 60; q++) { let ok = false; for (let a = 0; a < TAU && !ok; a += .3) if (TER.depth(x + Math.cos(a) * q, z + Math.sin(a) * q) > 1.3 && TER.free(x + Math.cos(a) * q, z + Math.sin(a) * q)) { x += Math.cos(a) * q; z += Math.sin(a) * q; ok = true; } if (ok) break; }
  G.startAt = [x, z]; BOAT.pos.set(x, 0, z); placeBoat(x, z, yaw); plantTrees(); plantShore(); placeBoat(x, z, yaw);
  if (G.dive) G.dive.load(); Object.assign(G.look, { yaw: 0, pitch: -.1, ty: 0, tp: -.1 }); updateSky(0); updateEnv(true);
  if (G.fishing) G.fishing.reset(); if (G.animals) G.animals.load(); if (G.fishes) G.fishes.load(); if (G.chart) G.chart.build(); if (G.fx) G.fx.load();
}

function updateEnv(force) { // soft light and reflections on shiny things, taken from the sky
  if (!force && Math.abs(G.hour - G.envHour) < .5) return; G.envHour = G.hour; const pm = G.pmrem || (G.pmrem = new THREE.PMREMGenerator(G.renderer)); const s = new THREE.Scene(), d = SKY.dome.clone(); d.layers.set(0); s.add(d); const old = G.envRT; G.envRT = pm.fromScene(s, .02, .1, 200); G.scene.environment = G.envRT.texture; G.scene.environmentIntensity = G.place.indoor ? .3 : .42; if (old) old.dispose();
}

function updateCamera(dt) {
  if (G.dive && G.dive.on) { G.dive.camera(dt); return; }
  const L = G.look, c = G.cam, F = G.fishing; L.idle += dt; const aim = F && F.aim; // turn gently toward the float or the fish
  if (aim && L.idle > .5) { const p = BOAT.group.worldToLocal(aim.clone()).sub(EYE), ty = Math.atan2(-p.x, -p.z), tp = Math.atan2(p.y, Math.hypot(p.x, p.z)); L.ty += wrapA(ty - L.ty) * (1 - Math.exp(-dt * 2.4)); L.tp = damp(L.tp, clamp(tp + .02, -.75, .3), 2.4, dt); }
  else if (!aim && BOAT.rowing && L.idle > 1.6) { L.ty = damp(L.ty, 0, 1.1, dt); L.tp = damp(L.tp, -.10, 1.1, dt); }
  L.yaw = damp(L.yaw, L.ty, 14, dt); L.pitch = damp(L.pitch, L.tp, 14, dt);
  BOAT.tilt = damp(BOAT.tilt, Math.sin(L.yaw) * -.02, 2, dt);
  const e = BOAT.group.localToWorld(EYE.clone().add(V3(Math.sin(-L.yaw) * .07, 0, -.05))); c.position.copy(e); const calm = G.opt.calm ? .25 : .75;
  c.rotation.set(L.pitch + BOAT.pitch * calm, BOAT.yaw + L.yaw, -BOAT.roll * calm * Math.cos(L.yaw)); if (F && F.kick) { c.rotation.x += F.kick * .03 * Math.sin(G.t * 40); }
  const base = G.portrait ? 80 : 62, want = base * (F && F.zoom ? F.zoom : 1) + (G.motor && !G.opt.calm ? 7 * G.motor.hold * clamp((BOAT.speed - 2) / 4) : 0); const nf = damp(c.fov, want, 2.6, dt || 1); if (Math.abs(nf - c.fov) > .01) { c.fov = nf; c.updateProjectionMatrix(); } c.updateMatrixWorld(true);
}

G.timeScale = 1 / 38; // game hours per second: a full day takes about 15 minutes
function step(dt) {
  G.dt = dt; G.t += dt; U.uTime.value = G.t; const P = G.place; if (!P) return;
  if (!G.paused) {
    G.hour = (G.hour + dt * G.timeScale * (G.night > .6 ? 1.6 : 1)) % 24;
    if (!P.indoor) { G.nextRain = (G.nextRain ?? rand(160, 420)) - dt; if (G.nextRain < 0) { G.rainTo = G.rainTo ? 0 : rand(.35, 1); G.nextRain = G.rainTo ? rand(50, 110) : rand(220, 520); } } else G.rainTo = 0;
    G.rain = damp(G.rain, G.rainTo, .16, dt);
  }
  updateSky(dt); if (G.pilot) G.pilot.update(dt); updateBoat(dt); if (G.dive) G.dive.update(dt); updateCamera(dt); if (G.fishing) G.fishing.update(dt); updatePaws(dt); if (G.dive) G.dive.paws(dt); if (G.fishing) G.fishing.after(dt);
  if (G.fishes) G.fishes.update(dt); if (G.animals) G.animals.update(dt); if (G.fx) G.fx.update(dt); updateTrees(); updatePatches(); updateFloes(dt); updateCave(); updateWater(); if (G.sound) G.sound.update(dt); if (G.ui) G.ui.update(dt);
  G.catEye = damp(G.catEye || 0, G.eyeOn ? 1 : 0, 5, dt); U.uCat.value = G.catEye; G.final.uniforms.uLid.value = G.lid || 0; updateEnv();
}

let last = 0, slow = 0, fast = 0;
function frame(now) {
  requestAnimationFrame(frame); if (G.stopped) return; const raw = Math.min(.25, (now - last) / 1000 || .016); last = now; if (document.hidden) return; step(Math.min(raw, .05)); renderFrame();
  if (G.opt.auto !== false && G.t > 4 && raw < .2) { // drop detail if the device can't keep up
    slow = damp(slow, raw > .030 ? 1 : 0, .8, raw); fast = damp(fast, raw < .0175 ? 1 : 0, .25, raw); if (slow > .8 && G.dyn > .55) { G.dyn = Math.max(.55, G.dyn - .12); slow = 0; resizeGfx(); } else if (fast > .97 && G.dyn < 1) { G.dyn = Math.min(1, G.dyn + .06); fast = 0; resizeGfx(); }
  }
}
function boot() {
  const cv = document.getElementById('cv'); initGfx(cv); makeSharedTextures(); initSky(); initWater(); buildBoat(); buildPaws(); G.cat = G.CATS[0]; dressPaws(G.cat);
  for (const k of ['fx', 'dive', 'motor', 'fishes', 'animals', 'fishing', 'chart', 'sound', 'ui']) if (G[k] && G[k].init) G[k].init();
}
