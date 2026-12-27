'use strict';
// The shape of each place: shore line, lake bed, hills, far mountains, and the cave.
const TER = G.ter = { N: 256, S: 512, cell: 2 };

// How far a point is inside the water (metres, negative on land).
const SHORE = {
  whisker(x, z) {
    const r = Math.hypot(x * .92, z * 1.04), a = Math.atan2(z, x); const s = 99 + 9 * Math.sin(2 * a + .6) + 6 * Math.sin(3 * a + 2.1) + 7 * noise2(x * .03, z * .03, 4) + 2 * noise2(x * .12, z * .12, 6) - r;
    return Math.min(s, Math.hypot(x - 16, (z + 20) * 1.15) - 15 - 3.5 * noise2(x * .09, z * .09, 8));
  },
  maple(x, z) { const c = TER.riverX(z), d = TER.riverX(z + 1) - c; return (23 + 5 * Math.sin(z * .05 + 2) + 3 * noise2(x * .06, z * .06, 4) - Math.abs(x - c)) / Math.hypot(1, d); },
  cave(x, z) { const a = Math.atan2(z, x), r = Math.hypot(x, z); let s = 52 + 7 * Math.sin(3 * a + .7) + 4 * Math.sin(5 * a + 1) + 4 * noise2(x * .08, z * .08, 3) - r; for (const p of [[-17, -8, 5], [15, -24, 6], [24, 14, 4]]) s = Math.min(s, Math.hypot(x - p[0], z - p[1]) - p[2] - 1.4 * noise2(x * .3, z * .3, 9)); return s; },
  frozen(x, z) { const r = Math.hypot(x * .86, z * 1.1), a = Math.atan2(z, x); return 92 + 8 * Math.sin(2 * a + 2) + 5 * Math.sin(5 * a) + 6 * noise2(x * .035, z * .035, 7) - r; },
  ducky(x, z) { const c = TER.riverX(z), d = TER.riverX(z + 1) - c, w = 9 + 2 * Math.sin(z * .06) + 17 * Math.exp(-(((z - 8) / 30) ** 2)); return Math.min((w + 1.6 * noise2(x * .1, z * .1, 4) - Math.abs(x - c)) / Math.hypot(1, d), Math.hypot(x - 2, z - 2) - 4.5 - noise2(x * .3, z * .3, 2)); },
  guardian(x, z) { const n = Math.pow(Math.pow(Math.abs(x) / 1.18, 2.6) + Math.pow(Math.abs(z), 2.6), 1 / 2.6); return Math.min(80 + 6 * noise2(x * .03, z * .03, 2) + 2 * noise2(x * .13, z * .13, 5) - n, Math.hypot(x + 6, z + 12) - 8.5 - 2 * noise2(x * .15, z * .15, 8)); }
};
TER.riverX = z => G.place.id === 'maple' ? 27 * Math.sin(z * .021) + 11 * Math.sin(z * .043 + 1.2) : 34 * Math.sin(z * .02 + .5) + 9 * Math.sin(z * .051);

function shape(id, x, z, s) { // height of the ground, water level is 0
  const D = G.place.deep, r = Math.hypot(x, z);
  if (s > 0) {
    const wide = { whisker: 58, maple: 17, cave: 26, frozen: 48, ducky: 13, guardian: 34 }[id];
    let d = .16 * Math.min(s, 4) + Math.pow(sstep(0, wide, s), 1.25) * D * (.82 + .26 * noise2(x * .035, z * .035, 21)) + .35 * sstep(1, 8, s) * noise2(x * .16, z * .16, 22);
    if (id === 'maple' || id === 'ducky') d = lerp(d, .22 + .12 * noise2(x * .3, z * .3, 1), sstep(118, 136, Math.abs(z)));
    return -Math.max(d, .03 + .05 * Math.min(1, s));
  }
  const l = -s, hill = fbm(x * .011, z * .011, 4, 31), small = noise2(x * .09, z * .09, 33);
  if (id === 'cave') return .1 + Math.pow(l, 1.25) * 1.15 + small * Math.min(l, 3) * .7 + noise2(x * .3, z * .3, 2) * Math.min(1, l) * .4;
  let h = .05 + .13 * l + .25 * small * sstep(1, 8, l);
  if (id === 'whisker') h += sstep(6, 90, l) * (7 + 15 * Math.max(0, hill + .25)) + sstep(80, 170, l) * 26 * (1 + hill);
  if (id === 'maple') h += sstep(0, 7, l) * 1.4 + sstep(5, 70, l) * (9 + 18 * Math.max(0, hill + .2)) + sstep(70, 200, l) * 24;
  if (id === 'frozen') h += sstep(5, 70, l) * (8 + 14 * Math.max(0, hill + .2)) + sstep(55, 170, l) * 46 * (1 + hill);
  if (id === 'ducky') h = .05 + .09 * Math.min(l, 9) + sstep(6, 120, l) * (6 + 16 * Math.max(-.2, hill)) + .3 * small * sstep(1, 6, l);
  if (id === 'guardian') { // cliffs around the north half
    const c = cliffAt(x, z); h += c * (sstep(.6, 3.4, l) * (11 + 3 * noise2(x * .05, z * .05, 4)) + sstep(3, 60, l) * 8 * (1 + hill)) + (1 - c) * sstep(5, 80, l) * (7 + 10 * Math.max(0, hill + .2)) + sstep(90, 180, l) * 20;
  }
  return h;
}
function cliffAt(x, z) { return r2c(Math.hypot(x, z)) * sstep(.15, -.25, z / (Math.hypot(x, z) + 1) + .18 * noise2(x * .02, z * .02, 3)); }
const r2c = r => sstep(30, 45, r);

function gridAt(A, x, z) {
  const N = TER.N, fx = clamp(x / TER.cell + N / 2 - .5, 0, N - 1.001), fz = clamp(z / TER.cell + N / 2 - .5, 0, N - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * N + i;
  return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + N] * (1 - u) + A[k + N + 1] * u) * v;
}
TER.h = (x, z) => gridAt(TER.H, x, z);          // ground height
TER.depth = (x, z) => Math.max(0, -TER.h(x, z)); // water depth
TER.s = (x, z) => gridAt(TER.SD, x, z);          // distance inside the shore
TER.ice = (x, z) => TER.I ? gridAt(TER.I, x, z) : 0;
TER.slope = (x, z) => Math.hypot(TER.h(x + 1, z) - TER.h(x - 1, z), TER.h(x, z + 1) - TER.h(x, z - 1)) / 2;
TER.free = (x, z) => TER.depth(x, z) > .42 && TER.ice(x, z) < .46 && Math.abs(x) < 246 && Math.abs(z) < 246; // can the boat float here?

const GROUND_FRAG = `
uniform vec3 gA,gB,gRock,gBed; uniform float gKind;
float gN(vec2 p){ return texture2D(uNoise,p).g; }`;
function groundMaterial(P) {
  const col = h => ({ value: hex(h) });
  return dress(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .95, metalness: 0 }), {
    key: 'ground', uniforms: { gA: col(P.ground[0]), gB: col(P.ground[1]), gRock: col(P.ground[2]), gBed: col(P.bed), gKind: { value: P.n } }, fragHead: GROUND_FRAG,
    color: `
vec3 gn=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);
vec2 wp=vWP.xz; float n1=texture2D(uNoise,wp*.013).r, n2=texture2D(uNoise,wp*.07).r, n3=texture2D(uNoise,wp*.43).g, n4=texture2D(uNoise,wp*1.9).g;
float slope=1.-gn.y; vec2 rp=vec2(vWP.x+vWP.z*.7,vWP.y*1.6); float r1=texture2D(uNoise,rp*.05).r, r2=texture2D(uNoise,rp*.31).g, rc=texture2D(uNoise,rp*.045+r1*.05).b;
vec3 base=mix(gA,gB,smoothstep(.35,.65,n1*.6+n2*.4)); base*=.62+.75*n3*(.6+.8*n4);
vec3 rock=gRock*(.55+.6*r2+.35*(r1-.5))*mix(.62,1.,smoothstep(.0,.12,rc));
float rk=smoothstep(.20,.42,slope+(n3-.5)*.18); vec3 c0=mix(base,rock,rk);
float shoreH=vWP.y-(n2-.5)*.7; vec3 sand=mix(gBed,gRock,smoothstep(.45,.6,n3)*.6)*(.7+.6*n4);
c0=mix(sand,c0,smoothstep(.12,.75,shoreH));
if(gKind>3.5&&gKind<4.5){ c0=mix(c0,vec3(.86,.91,.97)*(.93+.12*n3),(1.-smoothstep(.30,.5,slope+(n3-.5)*.12))*smoothstep(-.3,.2,shoreH)); }
float under=smoothstep(.05,-.15,vWP.y); 
if(under>0.){ vec3 bd=gBed*(.45+.75*n3)*(.75+.5*n4); float st=smoothstep(.5,.62,texture2D(uNoise,wp*.19).b*n2*1.7); bd=mix(bd,gRock*.6*(.7+.6*n4),st*.7); bd=mix(bd,vec3(.10,.15,.05),smoothstep(.52,.70,n2)*smoothstep(-.6,-2.,vWP.y)*.65); c0=mix(c0,bd,under); }
c0*=mix(1.,.55,smoothstep(.28,-.02,vWP.y)*(1.-under*.35)); c0*=1.-.25*uWet;
diffuseColor.rgb=c0;`,
    rough: 'roughnessFactor=mix(.95,.35,smoothstep(.25,.0,vWP.y)*(1.-under)+uWet*.35);',
    normal: `{ float e=.08; vec2 q=wp*.5; float a0=gN(q),ax=gN(q+vec2(e,0.)),az=gN(q+vec2(0.,e)); float b0=gN(rp*.2),bx=gN(rp*.2+vec2(.05,0.)),by=gN(rp*.2+vec2(0.,.05));
 float fd=1./(1.+length(vViewPosition)*.04); vec3 g=mix(vec3(a0-ax,0.,a0-az)*1.6,vec3((b0-bx),(b0-by),(b0-bx)*.7)*3.2,rk)*fd; normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz); }`,
    light: `
if(vWP.y<0.){ float dp=-vWP.y; vec2 cq=vWP.xz*.23; float k1=texture2D(uWaveTex,cq+uTime*.021).b,k2=texture2D(uWaveTex,cq.yx*1.13-uTime*.017).b; float ca=pow(max(1.-abs(k1-k2)*2.2,0.),9.); outgoingLight*=exp(-dp*vec3(.16,.05,.04)); outgoingLight+=diffuseColor.rgb*uSunCol*ca*uCaust*.42*exp(-dp*.42)*smoothstep(0.,.35,dp); }`
  });
}

function buildTerrain() {
  const P = G.place, N = TER.N, H = TER.H = new Float32Array(N * N), SD = TER.SD = new Float32Array(N * N), fn = SHORE[P.id]; TER.I = P.snow ? new Float32Array(N * N) : null;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5 - N / 2) * TER.cell, z = (j + .5 - N / 2) * TER.cell, k = j * N + i, s = fn(x, z); SD[k] = s; H[k] = shape(P.id, x, z, s);
    if (P.snow) { // ice along the shore and in wide sheets, with open leads between
      const lead = Math.min(Math.hypot((x - 2) * .8, z - 32) - 23, Math.abs(x - 20 * Math.sin(z * .035)) - 11 - 3 * noise2(x * .05, z * .05, 3), Math.hypot(x + 26, (z + 26) * 1.2) - 27, Math.hypot(x - 38, z + 4) - 18); // negative in open water
      TER.I[k] = clamp(.5 + Math.max((14 + 5 * noise2(x * .06, z * .06, 11) - s) * .09, (lead + 4 * noise2(x * .09, z * .09, 12)) * .10)); if (s < -3) TER.I[k] = 0;
    }
  }
  const pos = new Float32Array(N * N * 3), idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; pos[k * 3] = (i + .5 - N / 2) * TER.cell; pos[k * 3 + 1] = H[k]; pos[k * 3 + 2] = (j + .5 - N / 2) * TER.cell; }
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; if (P.indoor && Math.min(H[a], H[d]) > 42) continue; (i + j) & 1 ? idx.push(a, c, b, b, c, d) : idx.push(a, c, d, a, d, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, groundMaterial(P)); mesh.receiveShadow = true; G.world.add(mesh);
  // the same shape as a texture, for the water
  const d = new Uint16Array(N * N * 2), hf = THREE.DataUtils.toHalfFloat; for (let k = 0; k < N * N; k++) { d[k * 2] = hf(H[k]); d[k * 2 + 1] = hf(TER.I ? TER.I[k] : 0); }
  const t = new THREE.DataTexture(d, N, N, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; WATER.u.tMap.value = t; WATER.u.uMapS.value = TER.S;
  if (P.mount) buildMountains(P); if (P.indoor) buildCave();
}

function buildMountains(P) {
  const [rock, low, height, snowK] = P.mount, na = 340, nr = 44, pos = [], col = [], idx = [], cr = hex(rock), cl = hex(low), sn = hex('#eef3f8'), c = hex('#fff'), seed = P.n * 11;
  for (let j = 0; j < nr; j++) for (let i = 0; i <= na; i++) {
    const a = i / na * TAU, r = 262 + Math.pow(j / (nr - 1), 1.3) * 880, x = Math.cos(a) * r, z = Math.sin(a) * r, k = j / (nr - 1);
    const range = .45 + .75 * Math.pow(clamp(.5 + .6 * noise2(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7, seed)), 1.5) + (P.id === 'maple' ? -.3 * Math.exp(-((Math.abs(Math.sin(a)) - 1) ** 2) * 40) : 0);
    const prof = sstep(.02, .62, k) * (1 - .25 * sstep(.75, 1, k)); let h = -2.5 + 26 * sstep(262, 400, r) * (.6 + .5 * noise2(x * .008, z * .008, 9)) + height * range * prof * (.30 + .85 * ridged(x * .0042, z * .0042, 6, seed) + .16 * noise2(x * .0021, z * .0021, 5)); h += 9 * prof * noise2(x * .03, z * .03, 8);
    const s = Math.sin(i / na * Math.PI * 2); pos.push(x, h, z); const t = clamp(h / height), n = noise2(x * .02, z * .02, 3) * .1; c.copy(cl).lerp(cr, sstep(.18, .42, t + n)).lerp(sn, sstep(snowK, snowK + .16, t + n * 1.6)); col.push(c.r, c.g, c.b);
    if (j < nr - 1 && i < na) { const q = j * (na + 1) + i; idx.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { key: 'mount', color: 'vec2 mq=vec2(vWP.x+vWP.z*.6,vWP.y*1.4-vWP.x*.3); float ma=texture2D(uNoise,mq*.004).r,mb=texture2D(uNoise,mq*.021).g,mc=texture2D(uNoise,vWP.xz*.03).g; diffuseColor.rgb*=(.55+.6*ma+.45*(mb-.35)); diffuseColor.rgb*=mix(1.,.66+.45*smoothstep(.40,.55,mc),smoothstep(90.,45.,vWP.y));' });
  G.world.add(new THREE.Mesh(g, m));
}

// ---- the cave ---------------------------------------------------------------------
const CRYSTAL = ['#54e6ff', '#8a7bff', '#ff7be0', '#5dffc0', '#7fb4ff'];
function buildCave() {
  const P = G.place, r = rng(77), N = 90, S = 170, pos = [], idx = [];
  const ceil = TER.ceil = (x, z) => { const q = Math.hypot(x, z); return Math.max(24 - Math.pow(q / 62, 3) * 17 + 3.5 * noise2(x * .06, z * .06, 41) + 1.8 * noise2(x * .2, z * .2, 42), 3) };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = (i / N - .5) * S, z = (j / N - .5) * S; pos.push(x, ceil(x, z), z); if (i < N && j < N) { const a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const rockM = TER.rockM = rockMaterial(P.ground[2]); rockM.side = THREE.DoubleSide; G.world.add(new THREE.Mesh(g, rockM));
  // stalactites and stalagmites
  const cone = new THREE.ConeGeometry(1, 1, 9, 6); { const p = cone.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + .28 * noise2(p.getX(i) * 2 + y * 6, p.getZ(i) * 2, 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } cone.computeVertexNormals(); }
  const mats = [], o = new THREE.Object3D();
  for (let i = 0; i < 190; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 64, x = Math.cos(a) * q, z = Math.sin(a) * q, top = ceil(x, z), l = r.range(1, 7) * (r() < .15 ? 1.8 : 1), w = l * r.range(.1, .2); if (top - l < 5) continue; o.position.set(x, top - l / 2 + .5, z); o.scale.set(w, l, w); o.rotation.set(Math.PI, r() * 6, 0); o.updateMatrix(); mats.push(o.matrix.clone()); }
  for (let i = 0; i < 60; i++) { const a = r() * TAU, q = r.range(44, 64), x = Math.cos(a) * q, z = Math.sin(a) * q; if (TER.s(x, z) > .6) continue; const l = r.range(1, 4.5); o.position.set(x, TER.h(x, z) + l / 2 - .3, z); o.scale.set(l * .22, l, l * .22); o.rotation.set(0, r() * 6, 0); o.updateMatrix(); mats.push(o.matrix.clone()); }
  const im = new THREE.InstancedMesh(cone, rockM, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); G.world.add(im);
  // glowing crystals in clusters
  const shard = new THREE.CylinderGeometry(.55, .75, 1, 6, 1).toNonIndexed(), tip = new THREE.ConeGeometry(.55, .45, 6, 1).toNonIndexed(); tip.translate(0, .725, 0); const cg = joined([shard, tip]); cg.computeVertexNormals();
  const cm = dress(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .18, metalness: .1, emissive: '#fff', emissiveIntensity: 1 }), { key: 'crystal', emissive: 'float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6); float vein=texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y)*.6).r; totalEmissiveRadiance=diffuseColor.rgb*(.7+2.2*fr+1.6*vein*vein)*(.85+.15*sin(uTime*.7+vWP.x)); diffuseColor.rgb*=.35;' });
  const cl = [], cc = [], glow = TER.glows = [];
  const cluster = (x, y, z, size, color, down) => { const n = 5 + Math.floor(r() * 7), c = hex(color); for (let i = 0; i < n; i++) { const l = size * r.range(.4, 1) * (i ? .8 : 1.4), a = r() * TAU, t = i ? r.range(.15, .75) : .1; o.position.set(x + Math.cos(a) * size * .22 * (i ? 1 : 0), y, z + Math.sin(a) * size * .22 * (i ? 1 : 0)); o.rotation.set(Math.cos(a) * t + (down ? Math.PI : 0), 0, Math.sin(a) * t); o.scale.set(l * .17, l, l * .17); o.updateMatrix(); const m = o.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(0, .45, 0)); cl.push(m); cc.push(c.clone().multiplyScalar(r.range(.7, 1.1))); } glow.push({ x, y: y + (down ? -1 : 1) * size * .5, z, c, size }); };
  for (let i = 0; i < 400 && glow.length < 70; i++) { const a = r() * TAU, q = r.range(6, 62), x = Math.cos(a) * q, z = Math.sin(a) * q, s = TER.s(x, z); if (s > -.2 || s < -5) continue; if (glow.some(g2 => Math.hypot(g2.x - x, g2.z - z) < 4.5)) continue; cluster(x, TER.h(x, z) - .2, z, r.range(1.3, 4.6), r.pick(CRYSTAL), false); }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, q = r.range(8, 46), x = Math.cos(a) * q, z = Math.sin(a) * q; cluster(x, ceil(x, z) + .2, z, r.range(1.8, 5), r.pick(CRYSTAL), true); }
  // under the water: a pair of crystals beside every crevice, and a few small ones on the bed
  if (G.dive) { for (const q of G.dive.plan()) for (const s of [-1, 1]) { const x = q.x + Math.cos(q.a) * 1.55 * s - q.fx * -.1, z = q.z - Math.sin(q.a) * 1.55 * s; cluster(x, TER.h(x, z) - .1, z, r.range(.55, 1.05), q.color, false); }
    for (let i = 0, n = 0; i < 500 && n < 26; i++) { const a = r() * TAU, q = r.range(4, 46), x = Math.cos(a) * q, z = Math.sin(a) * q, d = TER.depth(x, z); if (d < 2.5 || TER.s(x, z) < 3 || glow.some(g2 => Math.hypot(g2.x - x, g2.z - z) < 4)) continue; n++; cluster(x, -d - .1, z, r.range(.4, .95), r.pick(CRYSTAL), false); } }
  const ci = new THREE.InstancedMesh(cg, cm, cl.length); cl.forEach((m, i) => { ci.setMatrixAt(i, m); ci.setColorAt(i, cc[i]); }); ci.computeBoundingSphere(); G.world.add(ci);
  // a few real lights, moved to the crystals nearest the boat; the rest glow softly
  TER.lights = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight('#fff', 0, 46, 1.55); l.layers.enableAll(); G.world.add(l); TER.lights.push(l); }
  // daylight through the waterfall at the mouth
  const mouth = new THREE.PointLight('#bfe4ff', 900, 110, 1.6); mouth.position.set(0, 12, 56); mouth.layers.enableAll(); G.world.add(mouth);
  makeWaterfall(0, 53, 17, 17, Math.PI, 2.4); glowworms(r, ceil);
}
function glowworms(r, ceil) { // tiny blue lights all over the ceiling, like stars
  const p = [], s = []; for (let i = 0; i < 1500; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 60, x = Math.cos(a) * q, z = Math.sin(a) * q; if (noise2(x * .07, z * .07, 8) < -.15) continue; p.push(x, ceil(x, z) - .25, z); s.push(r.range(.5, 1.6)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uH: { value: 1 } }, vertexShader: 'attribute float aS; varying float vS; uniform float uTime; void main(){ vec4 p=viewMatrix*modelMatrix*vec4(position,1.); vS=aS*(.7+.3*sin(uTime*.8+position.x*3.)); gl_Position=projectionMatrix*p; gl_PointSize=clamp(aS*150./-p.z,2.,12.); }', fragmentShader: 'varying float vS; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.25,.75,1.)*exp(-d*d*5.)*vS*3.,1.); }' });
  G.world.add(new THREE.Points(g, m));
}
function updateCave() {
  if (!TER.lights || !G.place.indoor) return; const D = G.dive && G.dive.on ? G.dive.pos : null, b = D || G.boat.pos, far = p => Math.hypot(p.x - b.x, p.z - b.z, D ? p.y - D.y : p.y < 0 ? 400 : 0) - p.size * (D ? 1 : 3), L = TER.glows.slice().sort((p, q) => far(p) - far(q));
  TER.lights.forEach((l, i) => { const g = L[i]; l.position.set(g.x, g.y + .6, g.z); l.color.copy(g.c); l.intensity = (g.y < 0 ? 15 : 150) * Math.sqrt(g.size) * (.9 + .1 * Math.sin(G.t * .7 + g.x)); });
}

function makeWaterfall(x, z, w, h, ry, thick = 1) {
  const g = new THREE.PlaneGeometry(w, h, 16, 24); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .5 - p.getY(i) / h; p.setZ(i, thick * (1 - Math.pow(1 - k, 2)) + .4 * Math.sin(p.getX(i) * 1.3)); } g.computeVertexNormals(); }
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uBr: { value: G.place.indoor ? 1.5 : 1 } }, vertexShader: 'varying vec2 vU; varying vec3 vWP; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec2 vU; varying vec3 vWP; uniform sampler2D uNoise; uniform float uTime,uBr; ${GLSL_FOG}
void main(){ float x=vU.x*${(w / 9).toFixed(2)}; float a=texture2D(uNoise,vec2(x*.9,vU.y*.32+uTime*.42)).r,b=texture2D(uNoise,vec2(x*2.6+.4,vU.y*.5+uTime*.66)).g; float f=smoothstep(.30,.72,a*.6+b*.5); float e=smoothstep(0.,.09,vU.x)*smoothstep(1.,.91,vU.x); float al=(.45+.55*f)*e; vec3 lit=(uAmb*.6+uSunCol*.25+(uBr>1.2?vec3(.55,.85,1.05):vec3(0.)))*uBr; vec3 c=mix(vec3(.45,.68,.76),vec3(.95,1.,1.),f)*lit; c=mix(c,vec3(1.)*lit,smoothstep(.16,.0,vU.y)*.7); gl_FragColor=vec4(airFog(c,vWP),clamp(al+smoothstep(.12,.0,vU.y)*.4*e,0.,1.)); }` });
  const f = new THREE.Mesh(g, m); f.position.set(x, h / 2 - .1, z); f.rotation.y = ry; f.renderOrder = 200; G.world.add(f);
  G.falls = { x, z, w }; return f;
}

// ---- rocks ---------------------------------------------------------------------------
function rockMaterial(color) {
  return dress(new THREE.MeshStandardMaterial({ color, roughness: .92 }), {
    key: 'rock', color: `float up=clamp(normalize((vec4(vNormal,0.)*viewMatrix).xyz).y,0.,1.); vec2 rp=up>.6?vWP.xz*1.1:vec2(vWP.x+vWP.z*.8,vWP.y*1.3+vWP.z*.2); float r1=texture2D(uNoise,rp*.11).r,r2=texture2D(uNoise,rp*.7).g,rc=texture2D(uNoise,rp*.07+r1*.06).b; diffuseColor.rgb*=(.45+.7*r2+.35*(r1-.5))*mix(.6,1.,smoothstep(0.,.1,rc));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.125,.045)*(.6+.8*r2),smoothstep(.62,.9,up+(r1-.5)*.6)*(1.-uSnow)*step(.5,uCaust+.4)*.75); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.92,.97),smoothstep(.35,.6,up+(r1-.5)*.4)*uSnow); diffuseColor.rgb*=mix(.45,1.,smoothstep(.02,.3,vWP.y+(r1-.5)*.2));`,
    rough: 'roughnessFactor=cameraPosition.y<0.||vWP.y<-.25?1.:mix(.3,.92,smoothstep(.02,.3,vWP.y));', normal: '{ vec2 q=rp*.45; float a0=texture2D(uNoise,q).g,ax=texture2D(uNoise,q+vec2(.03,0.)).g,ay=texture2D(uNoise,q+vec2(0.,.03)).g; normal=normalize(normal+(viewMatrix*vec4((a0-ax),(a0-ay),(a0-ax)*.6,0.)).xyz*2.6); }'
  });
}
function rockGeo(seed, detail = 3) {
  const g = THREE.mergeVertices(new THREE.IcosahedronGeometry(1, detail).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position, v = V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone(); let k = 1 + .42 * noise2(n.x * 1.3 + seed, n.y * 1.3 + n.z * 1.1, seed) + .16 * noise2(n.x * 3 + n.z * 2, n.y * 3, seed + 3); for (let f = 0; f < 5; f++) { const d = V3(hash2(f, seed, 1) - .5, hash2(f, seed, 2) - .4, hash2(f, seed, 3) - .5).normalize(), q = n.dot(d) * k; if (q > .72) k *= .72 / q; } p.setXYZ(i, n.x * k, n.y * k * .78, n.z * k); }
  g.computeVertexNormals(); return g;
}
