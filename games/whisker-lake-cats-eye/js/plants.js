'use strict';
// Trees, reeds, grass, lilies, rocks and the other things on the shore.
const PL = G.plants = {};

// ---- painted leaf textures -----------------------------------------------------------
function texPine() {
  const [c, g] = makeCanvas(256), r = rng(11);
  g.lineCap = 'round'; const needle = (x, y, a, l, col) => { g.strokeStyle = col; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); };
  const twig = (x, y, a, len, w) => {
    const n = Math.floor(len / 2.1); for (let i = 0; i < n; i++) { const k = i / n, px = x + Math.cos(a) * len * k, py = y + Math.sin(a) * len * k; for (const s of [-1, 1]) { const v = r.range(.55, 1.15); needle(px, py, a + s * r.range(.5, 1), r.range(8, 13) * (1 - k * .45), `rgb(${52 * v + 10},${88 * v},${44 * v})`); } }
    g.strokeStyle = '#4a3826'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len * .8, y + Math.sin(a) * len * .8); g.stroke();
  };
  for (let i = 0; i < 15; i++) { const k = i / 15, y = 250 - k * 215, l = (1 - k * .8) * 98 * r.range(.8, 1.05); twig(128, y, -Math.PI / 2 - r.range(.8, 1.05), l, 2); twig(128, y - 5, -Math.PI / 2 + r.range(.8, 1.05), l, 2); }
  twig(128, 252, -Math.PI / 2, 245, 4); return cutoutTex(c);
}
function texLeaves(kind) {
  const [c, g] = makeCanvas(256), r = rng(kind.length * 7 + 3);
  const leaf = (x, y, a, s, v) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${255 * v},${255 * v},${255 * v})`; g.beginPath();
    if (kind === 'maple') { for (let i = 0; i < 5; i++) { const q = (i - 2) * .72 - Math.PI / 2, l = s * (i === 2 ? 1.1 : i === 1 || i === 3 ? 1 : .7); g.moveTo(0, 0); g.lineTo(Math.cos(q - .3) * l * .5, Math.sin(q - .3) * l * .5); g.lineTo(Math.cos(q) * l, Math.sin(q) * l); g.lineTo(Math.cos(q + .3) * l * .5, Math.sin(q + .3) * l * .5); } }
    else if (kind === 'blossom') { for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; g.ellipse(Math.cos(q) * s * .42, Math.sin(q) * s * .42, s * .36, s * .27, q, 0, TAU); } }
    else if (kind === 'bamboo') { g.ellipse(0, -s * 1.1, s * .2, s * 1.3, 0, 0, TAU); }
    else g.ellipse(0, -s * .5, s * .36, s * .62, 0, 0, TAU);
    g.fill(); if (kind === 'blossom') { g.fillStyle = `rgba(200,90,120,.9)`; g.beginPath(); g.arc(0, 0, s * .16, 0, TAU); g.fill(); } g.restore();
  };
  const n = { maple: 85, blossom: 120, bamboo: 60, oak: 130 }[kind]; g.strokeStyle = '#6a5a48'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = r() * TAU; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 95, 128 + Math.sin(a) * 95); g.stroke(); }
  for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.pow(r(), .6) * 104; leaf(128 + Math.cos(a) * q, 128 + Math.sin(a) * q, kind === 'bamboo' ? Math.PI + r.range(-.6, .6) : r() * TAU, r.range(11, 17) * (kind === 'maple' ? 1.25 : kind === 'bamboo' ? 1.6 : 1), .5 + .5 * (i / n) * r.range(.75, 1)); }
  return cutoutTex(c);
}
function texBlades(kind) { // grass, reeds, cattails, flowers
  const [c, g] = makeCanvas(256), r = rng(kind.length + 40); g.lineCap = 'round';
  const blade = (x, h, w, bend, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w, 256); g.quadraticCurveTo(x - w * .6 + bend * .3, 256 - h * .6, x + bend, 256 - h); g.quadraticCurveTo(x + w * .8 + bend * .3, 256 - h * .55, x + w, 256); g.fill(); };
  const n = { grass: 34, reed: 22, cattail: 15, flower: 24 }[kind];
  for (let i = 0; i < n; i++) { const x = r.range(26, 230), h = r.range(.45, 1) * (kind === 'reed' ? 245 : kind === 'cattail' ? 220 : 200), v = r.range(.55, 1.05), col = kind === 'reed' ? `rgb(${150 * v},${148 * v},${78 * v})` : `rgb(${112 * v},${142 * v},${58 * v})`; blade(x, h, r.range(2, 4), r.range(-34, 34), col); }
  if (kind === 'cattail') for (let i = 0; i < 6; i++) { const x = r.range(50, 206), h = r.range(180, 236), b = r.range(-10, 10); g.strokeStyle = '#8a8a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 256); g.lineTo(x + b, 256 - h); g.stroke(); g.strokeStyle = '#5a3a20'; g.lineWidth = 11; g.beginPath(); g.moveTo(x + b * .78, 256 - h * .78); g.lineTo(x + b * .95, 256 - h * .93); g.stroke(); }
  if (kind === 'reed') for (let i = 0; i < 8; i++) { const x = r.range(40, 216), y = r.range(12, 60); g.strokeStyle = '#a89a58'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 256); g.lineTo(x, y + 20); g.stroke(); g.fillStyle = 'rgba(176,150,108,.95)'; for (let k = 0; k < 16; k++) { g.beginPath(); g.ellipse(x + r.range(-7, 7), y + k * 2.4, 2, 6, r.range(-.6, .6), 0, TAU); g.fill(); } }
  if (kind === 'flower') for (let i = 0; i < 13; i++) { const x = r.range(30, 226), y = r.range(40, 170), col = r.pick(['#ffffff', '#ffd34d', '#ff8fb0', '#c79bff', '#ffd34d']); g.strokeStyle = '#6f8a3c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 256); g.lineTo(x, y); g.stroke(); g.fillStyle = col; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 3.2, a, 0, TAU); g.fill(); } g.fillStyle = '#e8a020'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
  return cutoutTex(c);
}
function texBark(a, b, stripes) { const [c, g] = makeCanvas(64, 256), r = rng(5); g.fillStyle = a; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 260; i++) { g.strokeStyle = b; g.globalAlpha = r.range(.1, .5); g.lineWidth = r.range(1, 3); const x = r() * 64, y = r() * 256; g.beginPath(); if (stripes) { g.moveTo(x, y); g.lineTo(x + r.range(6, 22), y + r.range(-2, 2)); } else { g.moveTo(x, y); g.lineTo(x + r.range(-3, 3), y + r.range(14, 46)); } g.stroke(); } return canvasTex(c, true); }

// ---- tree shapes: every tree is a trunk part and a leaf part --------------------------
function cards(list) { // list of {p, u, v, n, shade}: flat leaf pictures, lit as if part of a round crown
  const pos = [], nor = [], uv = [], col = [], idx = []; let k = 0;
  for (const c of list) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(c.p.x + c.u.x * a + c.v.x * b, c.p.y + c.u.y * a + c.v.y * b, c.p.z + c.u.z * a + c.v.z * b); nor.push(c.n.x, c.n.y, c.n.z); uv.push(a * .5 + .5, b * .5 + .5); const s = c.shade * (b > 0 ? 1.06 : .9); col.push(s, s, s); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
function pineShape(seed) {
  const r = rng(seed), H = 1, trunk = tubeGeo([V3(0, -.03, 0), V3(r.range(-.01, .01), .5, 0), V3(0, .97, 0)], [.022, .013, .002], 7), L = [], tiers = 17, slim = r.range(.17, .24);
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1), y = .10 + .84 * Math.pow(k, .92), R = slim * Math.pow(1 - k, .8) + .018, n = k > .85 ? 4 : 7, a0 = r() * TAU;
    for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU + r.range(-.25, .25), d = V3(Math.cos(a), 0, Math.sin(a)), droop = lerp(.42, -.35, k) + r.range(-.08, .08), out = d.clone().multiplyScalar(Math.cos(droop)).add(V3(0, -Math.sin(droop), 0)), l = R * r.range(.8, 1.15), side = V3(-d.z, 0, d.x).applyAxisAngle(out, r.range(-.4, .4)); L.push({ p: out.clone().multiplyScalar(l * .5).add(V3(0, y, 0)), u: side.multiplyScalar(l * .55), v: out.clone().multiplyScalar(l * .52), n: d.clone().multiplyScalar(.75).add(V3(0, .65, 0)).normalize(), shade: lerp(.62, 1.08, k) * r.range(.85, 1.1) }); }
  }
  return { trunk, leaf: cards(L), H };
}
function broadShape(seed, o) {
  const r = rng(seed), tr = [], L = [], blobs = [], hT = o.trunk, bend = r.range(-.05, .05);
  const top = V3(bend, hT, r.range(-.04, .04)); tr.push(tubeGeo([V3(0, -.04, 0), V3(bend * .3, hT * .5, 0), top], [.036, .026, .02], 8));
  const nb = o.branches; for (let i = 0; i < nb; i++) { const a = i / nb * TAU + r.range(-.4, .4), out = r.range(.16, .28) * o.wide, up = r.range(.12, .36), e = top.clone().add(V3(Math.cos(a) * out, up, Math.sin(a) * out)); tr.push(tubeGeo([top.clone().add(V3(0, -.04 * r(), 0)), top.clone().lerp(e, .5).add(V3(0, -.02, 0)), e], [.016, .010, .004], 5)); blobs.push([e, r.range(.13, .19) * o.wide]); }
  blobs.push([V3(bend, hT + .35, 0), .19 * o.wide], [V3(bend, hT + .2, 0), .22 * o.wide]);
  const cen = V3(bend, hT + .2, 0);
  for (const [c, R] of blobs) for (let i = 0; i < o.cards; i++) { const d = V3(r() - .5, (r() - .42) * .85, r() - .5).normalize(), p = c.clone().addScaledVector(d, R * r.range(.55, 1.02)); if (p.y > .90) p.y = .90 - r() * .06; const a = V3(r() - .5, r() - .5, r() - .5).normalize(), u = V3().crossVectors(d, a).normalize(), v = V3().crossVectors(u, d.clone().addScaledVector(a, .9).normalize()).normalize(), s = o.size * r.range(.8, 1.2), n = p.clone().sub(cen).normalize().multiplyScalar(.7).add(d.clone().multiplyScalar(.45)).add(V3(0, .25, 0)).normalize(); L.push({ p, u: u.multiplyScalar(s), v: v.multiplyScalar(s), n, shade: clamp(.55 + (p.y - hT) * .75 + d.y * .18, .45, 1.1) * r.range(.88, 1.1) }); }
  return { trunk: joined(tr.map(g => tinted(g, '#fff'))), leaf: cards(L), H: 1 };
}
function bambooShape(seed) {
  const r = rng(seed), tr = [], L = []; for (let i = 0; i < 7; i++) { const a = r() * TAU, q = r.range(.02, .11), x = Math.cos(a) * q, z = Math.sin(a) * q, h = r.range(.7, 1), lx = r.range(-.07, .07), lz = r.range(-.07, .07); tr.push(tubeGeo([V3(x, -.03, z), V3(x + lx * .2, h * .5, z + lz * .2), V3(x + lx, h, z + lz)], [.0075, .007, .003], 5)); for (let j = 0; j < 9; j++) { const k = r.range(.35, 1), p = V3(x + lx * k * k + r.range(-.06, .06), h * k, z + lz * k * k + r.range(-.06, .06)), b = r() * TAU, s = r.range(.05, .085); L.push({ p, u: V3(Math.cos(b) * s, 0, Math.sin(b) * s), v: V3(r.range(-.02, .02), s, r.range(-.02, .02)), n: V3(Math.cos(b + 1.5) * .5, .7, Math.sin(b + 1.5) * .5).normalize(), shade: .6 + k * .45 }); } }
  return { trunk: joined(tr.map(g => tinted(g, '#fff'))), leaf: cards(L), H: 1 };
}

const SWAY = 'float sw=uTime*1.1+iPos.x*.21+iPos.z*.17; float hh=max(position.y,0.); transformed.xz+=vec2(sin(sw)+.5*sin(sw*2.3+position.x*9.),cos(sw*.83)+.4*sin(sw*2.9+position.z*8.))*hh*hh*.018*uWind; transformed+=normal*sin(uTime*3.1+position.x*31.+position.y*23.+iPos.x)*.0035*uWind*hh;';
const KINDS = {
  pine: { make: s => pineShape(s), tex: 'pine', bark: ['#5a4634', '#2e2218'], h: [9, 19], tint: ['#7d8f78', '#93a486', '#6f8a78', '#a0a884'] },
  snowpine: { make: s => pineShape(s), tex: 'pine', bark: ['#4e4238', '#2a221b'], h: [8, 17], tint: ['#8a9a90', '#7b8f8a'], snow: 1 },
  maple: { make: s => broadShape(s, { trunk: .34, branches: 6, wide: 1.05, cards: 24, size: .085 }), tex: 'maple', bark: ['#6a5a4a', '#352a20'], h: [8, 14], tint: ['#c23a1c', '#d8571e', '#e58a26', '#b02a20', '#e0a030', '#a8421e'] },
  oak: { make: s => broadShape(s, { trunk: .3, branches: 7, wide: 1.2, cards: 24, size: .088 }), tex: 'oak', bark: ['#5f5142', '#302518'], h: [7, 13], tint: ['#5a7a2c', '#6d8a34', '#4c6c2a', '#7f9440'] },
  blossom: { make: s => broadShape(s, { trunk: .3, branches: 7, wide: 1.25, cards: 24, size: .082 }), tex: 'blossom', bark: ['#54423e', '#2a1d1c'], h: [6, 10], tint: ['#ffc4d6', '#ffb0c8', '#ffd8e4', '#f79ab8'] },
  bamboo: { make: s => bambooShape(s), tex: 'bamboo', bark: ['#8a9a48', '#5f7030'], h: [9, 15], tint: ['#8fae48', '#a0b858', '#7a9c42'], stripes: 1 }
};
PL.tex = {}; PL.cache = {};
const leafTex = k => PL.tex[k] || (PL.tex[k] = k === 'pine' ? texPine() : ['grass', 'reed', 'cattail', 'flower'].includes(k) ? texBlades(k) : texLeaves(k));

function treeKind(k) { // shapes, materials and far-away pictures of one kind of tree; made once
  if (PL.cache[k]) return PL.cache[k]; const K = KINDS[k], o = { K, shapes: [] };
  o.leafMat = dress(new THREE.MeshLambertMaterial({ map: leafTex(K.tex), alphaTest: .42, side: THREE.DoubleSide, vertexColors: true }), {
    key: 'leaf' + (K.snow ? 's' : ''), vert: SWAY, normal: 'normal=normalize(vNormal);', // same light on both sides
    color: K.snow ? 'float upn=(vec4(normalize(vNormal),0.)*viewMatrix).y; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.93,.98),smoothstep(.35,.75,upn*.7+texture2D(uNoise,vWP.xz*.23+vWP.y*.1).g*.55));' : '',
    light: 'float bk=pow(max(dot(-normalize(vWP-cameraPosition),-uSunDir),0.),3.); outgoingLight+=diffuseColor.rgb*uSunCol*(.035+.16*bk);' });
  o.trunkMat = dress(new THREE.MeshLambertMaterial({ map: texBark(...K.bark, K.stripes) }), { key: 'trunk', vert: SWAY });
  for (let i = 0; i < 3; i++) { const s = K.make(i * 31 + k.length * 5 + 1); s.trunk.deleteAttribute('color'); if (!s.trunk.index) s.trunk = THREE.mergeVertices(s.trunk); o.shapes.push(s); }
  bakeFar(o); return PL.cache[k] = o;
}
function bakeFar(o) { // photograph each shape for use in the distance
  const R = G.renderer, S = 256, rt = new THREE.WebGLRenderTarget(S * 3, S, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, type: THREE.UnsignedByteType }); rt.texture.colorSpace = THREE.NoColorSpace; rt.texture.anisotropy = 4;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.52, .52, 1.02, -.02, -2, 2), vs = 'varying vec2 vUv; varying vec3 vC,vN; void main(){ vUv=uv; vC=vec3(1.); vN=normal;\n#ifdef LEAF\nvC=color;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const mk = (map, leaf) => new THREE.ShaderMaterial({ defines: leaf ? { LEAF: 1 } : {}, vertexColors: leaf, side: THREE.DoubleSide, uniforms: { map: { value: map }, snow: { value: o.K.snow ? 1 : 0 } }, vertexShader: vs, fragmentShader: 'varying vec2 vUv; varying vec3 vC,vN; uniform sampler2D map; uniform float snow; void main(){ vec4 t=texture2D(map,vUv);\n#ifdef LEAF\nif(t.a<.42)discard;\n#endif\nvec3 c=t.rgb*vC*(.78+.3*vN.y); if(snow>.5) c=mix(c,vec3(.85,.9,.96),smoothstep(.30,.68,vN.y*.9+.1)*.85); gl_FragColor=vec4(sqrt(c),1.); }' });
  const ml = mk(o.leafMat.map, true), mt = mk(o.trunkMat.map, false);
  R.setRenderTarget(rt); const cc = R.getClearAlpha(); R.setClearColor(0, 0); R.clear();
  o.shapes.forEach((s, i) => { sc.clear(); sc.add(new THREE.Mesh(s.leaf, ml), new THREE.Mesh(s.trunk, mt)); rt.viewport.set(i * S, 0, S, S); rt.scissor.set(i * S, 0, S, S); rt.scissorTest = true; R.setRenderTarget(rt); R.render(sc, cam); });
  rt.scissorTest = false; rt.viewport.set(0, 0, S * 3, S); R.setRenderTarget(null); R.setClearColor(0, cc);
  const g = new THREE.PlaneGeometry(1.04, 1.04); g.translate(0, .5, 0);
  o.farGeo = g; o.farMat = dress(new THREE.MeshLambertMaterial({ map: rt.texture, alphaTest: .3, side: THREE.DoubleSide }), {
    key: 'far' + (o.K.snow ? 's' : ''), vertHead: 'attribute float aVar; varying vec2 vBill;',
    vert: `vec3 cc3=(modelMatrix*vec4(iPos,1.)).xyz; vec2 dv=normalize(cameraPosition.xz-cc3.xz); vec3 rt3=vec3(dv.y,0.,-dv.x); float si=length(instanceMatrix[0].xyz); transformed=vec3(rt3.x*position.x,position.y,rt3.z*position.x); vBill=vec2(position.x,position.y-.5);`,
    vertNormal: 'vec3 c4=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz; vec2 d4=normalize(cameraPosition.xz-c4.xz); objectNormal=normalize(vec3(d4.y,0.,-d4.x)*position.x*1.5+vec3(0.,.55+position.y*.35,0.)+vec3(d4.x,0.,d4.y)*.55);',
    vertEnd: 'vMapUv=vec2((vMapUv.x*.985+.0075+aVar)/3.,vMapUv.y);', normal: 'normal=normalize(vNormal);',
    color: 'vec3 tc=sampledDiffuseColor.rgb/max(sampledDiffuseColor.a,.05); diffuseColor.rgb=tc*tc*vColor.rgb;', light: 'float bk=pow(max(dot(normalize(vWP-cameraPosition),uSunDir),0.),3.); outgoingLight+=diffuseColor.rgb*uSunCol*(.03+.10*bk);' });
}

// ---- planting --------------------------------------------------------------------------
function plantTrees() {
  const P = G.place, r = rng(P.n * 101), T = PL.trees = {}, put = (k, x, z, h, lean = 0) => { (T[k] = T[k] || []).push({ x, z, y: TER.h(x, z) - .15, h, a: r() * TAU, v: Math.floor(r() * 3), c: hex(r.pick(KINDS[k].tint)).multiplyScalar(r.range(.85, 1.15)) }); };
  const grid = (step, fn) => { for (let z = -250; z < 250; z += step) for (let x = -250; x < 250; x += step) { const px = x + r.range(-.5, .5) * step * .95, pz = z + r.range(-.5, .5) * step * .95, s = TER.s(px, pz); if (s < -1.2 && Math.abs(px) < 248 && Math.abs(pz) < 248) fn(px, pz, -s); } };
  const Q = Math.sqrt(1 / G.Q.trees);
  if (P.id === 'whisker') grid(6.1 * Q, (x, z, l) => { if (l < 2.5 || l > 135 || TER.slope(x, z) > .75) return; const gap = noise2(x * .03, z * .03, 60); if (gap < -.45 && l < 40) return; const w = l < 16 && r() < .22; put(w ? 'oak' : 'pine', x, z, w ? r.range(5, 9) : r.range(9, 19) * (l < 8 ? .7 : 1)); });
  if (P.id === 'maple') grid(6.8 * Q, (x, z, l) => { if (l < 3 || l > 130 || TER.slope(x, z) > .85) return; const k = r(); put(k < .8 ? 'maple' : k < .93 ? 'pine' : 'oak', x, z, k < .8 ? r.range(8, 14) : r.range(9, 16)); });
  if (P.id === 'frozen') grid(8.2 * Q, (x, z, l) => { if (l < 4 || l > 95 || TER.slope(x, z) > .7 || noise2(x * .025, z * .025, 61) < -.1) return; put('snowpine', x, z, r.range(6, 15)); });
  if (P.id === 'ducky') grid(15 * Q, (x, z, l) => { if (l < 4 || l > 170) return; const n = noise2(x * .03, z * .03, 62); if (n < .12) return; put('oak', x, z, r.range(5, 11)); });
  if (P.id === 'guardian') grid(6.6 * Q, (x, z, l) => { if (l < 2.6 || l > 130) return; const c = cliffAt(x, z); if (c > .3 && l < 5) return; const n = noise2(x * .022, z * .022, 63); if (x < -20 && z > -10 && l < 70 && n > -.35) { for (let i = 0; i < 2; i++) put('bamboo', x + r.range(-2, 2), z + r.range(-2, 2), r.range(8, 14)); } else if (n > -.05 && l < 45) put('blossom', x, z, r.range(6, 10)); else if (l > 8) put('oak', x, z, r.range(7, 13)); });
  PL.near = {}; PL.far = {};
  for (const k in T) {
    const o = treeKind(k), n = T[k].length; PL.near[k] = o.shapes.map(s => { const a = new THREE.InstancedMesh(s.trunk, o.trunkMat, 90), b = new THREE.InstancedMesh(s.leaf, o.leafMat, 90); for (const m of [a, b]) { m.count = 0; m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.world.add(m); } b.setColorAt(0, hex('#fff')); return [a, b]; });
    const g = o.farGeo.clone(), f = new THREE.InstancedMesh(g, o.farMat, n); g.setAttribute('aVar', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); f.frustumCulled = false; f.setColorAt(0, hex('#fff')); f.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); G.world.add(f); PL.far[k] = f;
  }
  PL.lastLod = null; updateTrees(true);
}
const _o = new THREE.Object3D();
function updateTrees(force) { // full trees near the boat, pictures of trees far away
  const b = G.boat ? G.boat.pos : V3(); if (!PL.trees || (!force && PL.lastLod && Math.hypot(b.x - PL.lastLod.x, b.z - PL.lastLod.z) < 5)) return; PL.lastLod = b.clone();
  for (const k in PL.trees) {
    const cnt = [0, 0, 0], N = PL.near[k], f = PL.far[k], av = f.geometry.attributes.aVar; let nf = 0;
    for (const t of PL.trees[k]) {
      const d = Math.hypot(t.x - b.x, t.z - b.z); _o.position.set(t.x, t.y, t.z); _o.scale.set(t.h, t.h, t.h);
      if (d < G.Q.lod && cnt[t.v] < 90) { _o.rotation.set(0, t.a, 0); _o.updateMatrix(); const i = cnt[t.v]++; N[t.v][0].setMatrixAt(i, _o.matrix); N[t.v][1].setMatrixAt(i, _o.matrix); N[t.v][1].setColorAt(i, t.c); }
      else { _o.rotation.set(0, 0, 0); _o.updateMatrix(); f.setMatrixAt(nf, _o.matrix); f.setColorAt(nf, t.c); av.array[nf] = t.v; nf++; }
    }
    N.forEach((p, i) => p.forEach(m => { m.count = cnt[i]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; })); f.count = nf; f.instanceMatrix.needsUpdate = true; f.instanceColor.needsUpdate = true; av.needsUpdate = true;
  }
}

// Things planted in patches: split into squares so the ones behind you aren't drawn.
function patches(geo, mat, list, reach, opt = {}) {
  const S = 40, cells = {}; for (const p of list) { const k = Math.floor(p.x / S) + ',' + Math.floor(p.z / S); (cells[k] = cells[k] || []).push(p); }
  for (const k in cells) { const L = cells[k], m = new THREE.InstancedMesh(geo, mat, L.length); let cx = 0, cz = 0; L.forEach((p, i) => { _o.position.set(p.x, p.y, p.z); _o.rotation.set(p.rx || 0, p.a, p.rz || 0); _o.scale.set(p.sx || p.s, p.s, p.sz || p.sx || p.s); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); if (p.c) m.setColorAt(i, p.c); cx += p.x; cz += p.z; }); m.computeBoundingSphere(); m.userData.c = [cx / L.length, cz / L.length]; m.userData.reach = reach; if (opt.shadow) m.castShadow = true; if (opt.recv) m.receiveShadow = true; if (opt.noRefl) m.layers.set(LAYER.NOREFLECT); G.world.add(m); PL.patch.push(m); }
}
function updatePatches() { const b = G.dive && G.dive.on ? G.dive.pos : G.boat.pos; for (const m of PL.patch) m.visible = Math.hypot(m.userData.c[0] - b.x, m.userData.c[1] - b.z) < m.userData.reach; }

function crossCards(n = 3) { const L = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI; L.push({ p: V3(0, .5, 0), u: V3(Math.cos(a) * .5, 0, Math.sin(a) * .5), v: V3(0, .5, 0), n: V3(0, 1, 0), shade: 1 }); } const g = cards(L), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const s = .45 + .65 * p.getY(i); c.setXYZ(i, s, s, s); } return g; }
function bladeMat(k) { return dress(new THREE.MeshLambertMaterial({ map: leafTex(k), alphaTest: .4, side: THREE.DoubleSide, vertexColors: true }), { key: 'blade', normal: 'normal=normalize(vNormal);', vert: 'float sw=uTime*1.6+iPos.x*.6+iPos.z*.5; transformed.x+=(sin(sw)+.4*sin(sw*2.7))*.09*uWind*position.y*position.y; transformed.z+=cos(sw*.8)*.05*uWind*position.y*position.y;', light: 'float bk=pow(max(dot(normalize(vWP-cameraPosition),uSunDir),0.),3.); outgoingLight+=diffuseColor.rgb*uSunCol*(.03+.16*bk);' }); }

function plantShore() {
  const P = G.place, id = P.id, r = rng(P.n * 777), Q = G.Q.grass; PL.patch = [];
  const along = (n, a, b, fn) => { for (let i = 0; i < n; i++) { const x = r.range(-180, 180), z = r.range(-180, 180), s = TER.s(x, z); if (s > a && s < b) fn(x, z, s); } };
  // rocks at the water's edge
  const rm = TER.rockM = TER.rockM && P.indoor ? TER.rockM : rockMaterial(P.ground[2]), RL = [[], [], []];
  const nRock = { whisker: 5200, maple: 9000, cave: 6000, frozen: 3400, ducky: 5200, guardian: 6000 }[id];
  along(nRock, -5, 2.4, (x, z, s) => { if (noise2(x * .07, z * .07, 70) < (id === 'maple' ? -.35 : .02)) return; const k = Math.pow(r(), 3) * 1.6 + .2, y = TER.h(x, z); RL[Math.floor(r() * 3)].push({ x, z, y: y + k * .08, s: k, sx: k * r.range(.9, 1.5), sz: k * r.range(.8, 1.3), a: r() * TAU, rx: r.range(-.2, .2), rz: r.range(-.2, .2) }); });
  G.boulders = []; const nb = { whisker: 9, maple: 26, cave: 7, frozen: 0, ducky: 10, guardian: 8 }[id];
  for (let i = 0; i < 4000 && G.boulders.length < nb; i++) { const x = r.range(-110, 110), z = r.range(-115, 115), s = TER.s(x, z), d = TER.depth(x, z); if (s < 2 || d > 3.4 || d < .5 || Math.hypot(x - P.start[0], z - P.start[1]) < 14) continue; if (G.boulders.some(b => Math.hypot(b.x - x, b.z - z) < 7)) continue; const k = r.range(1, 1.9) + d * .55, y = -d + k * .4; G.boulders.push({ x, z, r: k * 1.12 }); RL[i % 3].push({ x, z, y, s: k, sx: k * r.range(1, 1.25), sz: k, a: r() * TAU, rx: r.range(-.2, .2) }); }
  for (const L of RL) for (const q of L) if (q.s > .55 && q.s < 2 && TER.s(q.x, q.z) > -2.2 && !G.boulders.some(b => b.x === q.x && b.z === q.z)) G.solids.push({ x0: q.x, z0: q.z, x1: q.x, z1: q.z, r: Math.max(q.sx, q.sz) * .92, rock: 1 }); for (const b of G.boulders) G.solids.push({ x0: b.x, z0: b.z, x1: b.x, z1: b.z, r: b.r });
  RL.forEach((L, i) => { const big = L.filter(q => q.s > .75), sm = L.filter(q => q.s <= .75); patches(rockGeo(i * 5 + P.n), rm, big, 200, { shadow: true, recv: true }); patches(rockGeo(i * 5 + P.n, 1), rm, sm, 85, { recv: true }); });
  if (P.indoor) return;
  // reeds and cattails in the shallows, grass and flowers on the bank
  const green = (a, b) => hex('#fff').setRGB(r.range(a, b), r.range(a, b), r.range(a, b) * .9);
  if (!P.snow) {
    const reeds = [], cat = [], gr = [], fl = [], dens = { whisker: 1, maple: .5, ducky: 1.7, guardian: 1.1 }[id];
    along(42000 * dens * Q, -1.4, 2.2, (x, z, s) => { const n = noise2(x * .045, z * .045, 71); if (n < .08 || TER.depth(x, z) > .85 || (id === 'guardian' && cliffAt(x, z) > .3)) return; const h = r.range(1.1, 2.1); (r() < .3 ? cat : reeds).push({ x, z, y: TER.h(x, z) - .05, s: h, sx: r.range(.8, 1.3), a: r() * TAU, c: green(.8, 1.15) }); });
    along(76000 * Q, -13, -.35, (x, z, s) => { if (r() > sstep(-13, -2, s) + .15 || TER.slope(x, z) > .7) return; const h = r.range(.3, .75); gr.push({ x, z, y: TER.h(x, z) - .04, s: h, sx: r.range(.6, 1.2), a: r() * TAU, c: id === 'maple' ? green(.9, 1.2).multiply(hex('#ffe0a0')) : green(.7, 1.1) }); });
    if (id === 'ducky' || id === 'guardian' || id === 'whisker') along((id === 'ducky' ? 16000 : 5000) * Q, -11, -.6, (x, z) => { if (noise2(x * .08, z * .08, 73) < .1) return; fl.push({ x, z, y: TER.h(x, z) - .03, s: r.range(.35, .7), sx: r.range(.5, .9), a: r() * TAU, c: green(.9, 1.1) }); });
    const cg = crossCards(3), g2 = crossCards(2); patches(cg, bladeMat('reed'), reeds, 120); patches(cg, bladeMat('cattail'), cat, 120); patches(g2, bladeMat('grass'), gr, 62); patches(g2, bladeMat('flower'), fl, 75);
    plantLilies(r, along, id); if (id !== 'maple') plantWeeds(r, along);
  } else plantFloes(r);
  if (id === 'guardian') plantCliffs(r); if (id === 'ducky') buildBridge(62); if (id === 'whisker') { const x = 74, z = -62; for (let k = 0; k < 40; k++) { const q = 60 + k * 1.5, a = -.72, px = Math.cos(a) * q, pz = Math.sin(a) * q; if (TER.s(px, pz) < -1) { buildFallsRock(px, pz, Math.atan2(-px, -pz), r); break; } } }
  buildDock(P);
}
function plantLilies(r, along, id) {
  const n = { whisker: 5000, maple: 0, ducky: 7000, guardian: 20000 }[id], pads = [], lotus = []; PL.lily = []; if (!n) return;
  along(n * G.Q.grass + 2000, 1.2, id === 'guardian' ? 13 : 6, (x, z) => { if (noise2(x * .05, z * .05, 75) < (id === 'guardian' ? .12 : .28) || TER.depth(x, z) > 7 || Math.hypot(x - G.place.start[0], z - G.place.start[1]) < 9) return; const s = r.range(.22, .55); pads.push({ x, z, y: .015 + r() * .012, s, a: r() * TAU, c: hex(r.pick(['#4d7a35', '#5f8a3c', '#3f6d34', '#7d8f3e'])) }); if (r() < (id === 'guardian' ? .16 : .06)) lotus.push({ x: x + .1, z, y: .03, s: r.range(.14, .24), a: r() * TAU, c: hex(r.pick(id === 'guardian' ? ['#ff9fc0', '#ffd0e0', '#ffffff'] : ['#ffffff', '#fff3c0'])) }); PL.lily.push([x, z]); });
  const sh = new THREE.Shape(); sh.moveTo(0, 0); for (let i = 0; i <= 24; i++) { const a = .16 + i / 24 * (TAU - .32); sh.lineTo(Math.cos(a), Math.sin(a)); } const pg = new THREE.ShapeGeometry(sh, 1); pg.rotateX(-Math.PI / 2);
  const bob = 'transformed.y+=(sin(uTime*1.15+iPos.x*.6+iPos.z*.23)*.012+sin(uTime*1.7-iPos.z*.7)*.008)/max(length(instanceMatrix[1].xyz),.01);';
  const pm = dress(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .45, side: THREE.DoubleSide }), { key: 'pad', vertHead: 'varying vec2 vPad;', vert: 'vPad=position.xz;' + bob, fragHead: 'varying vec2 vPad;', color: 'float pr=length(vPad); float pa=atan(vPad.y,vPad.x); diffuseColor.rgb*=.75+.35*smoothstep(.0,.06,abs(fract(pa*3.18)-.5)*.5)+.25*pr; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.18,.10),smoothstep(.93,1.,pr)*.6);' });
  patches(pg, pm, pads, 130);
  const pet = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { const a = (i + k * .5) / 8 * TAU, t = .35 + k * .33, g = new THREE.SphereGeometry(.5, 6, 5); g.scale(.36, 1, .13); g.translate(0, .5, 0); g.rotateX(1.25 - t); g.rotateY(-a); pet.push(tinted(g, '#fff', (x, y) => .7 + .4 * y)); } pet.push(tinted(placed(new THREE.SphereGeometry(.2, 8, 6), 0, .25, 0), '#ffc93c'));
  patches(joined(pet), dress(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'lotus', vert: bob, light: 'outgoingLight+=diffuseColor.rgb*uSunCol*.05;' }), lotus, 130);
}
function plantWeeds(r, along) { // underwater plants you can see in the shallows
  const L = []; along(26000 * G.Q.grass, 1.5, 16, (x, z) => { const d = TER.depth(x, z); if (d < .7 || d > 4.5 || noise2(x * .07, z * .07, 77) < .05) return; L.push({ x, z, y: -d - .05, s: Math.min(d * .75, r.range(.5, 1.6)), sx: r.range(.5, 1), a: r() * TAU, c: hex('#5f7a35').multiplyScalar(r.range(.6, 1)) }); }); patches(crossCards(2), bladeMat('grass'), L, 34, { noRefl: true });
}
function plantFloes(r) { // loose plates of ice, and snow-covered humps
  const L = []; G.floes = []; for (let i = 0; i < 3000 && G.floes.length < 46; i++) { const x = r.range(-80, 80), z = r.range(-70, 80), s = TER.s(x, z), k = Math.pow(r(), 1.8) * 1.9 + .5; if (s < 6 || TER.ice(x, z) > .43 || TER.ice(x, z) < .2 && r() < .5 || Math.hypot(x - G.place.start[0], z - G.place.start[1]) < 9) continue; if (G.floes.some(f => Math.hypot(f.x - x, f.z - z) < f.r + k + 1)) continue; G.floes.push({ x, z, r: k, vx: r.range(-.02, .02), vz: r.range(-.02, .02), a: r() * TAU, ph: r() * 9 }); }
  const sh = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; sh.push([Math.cos(a) * (1 + r.range(-.22, .12)), Math.sin(a) * (1 + r.range(-.22, .12))]); }
  const s2 = new THREE.Shape(sh.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s2, { depth: .2, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, -.12, 0);
  const m = dress(new THREE.MeshStandardMaterial({ color: '#dfeef6', roughness: .55 }), { key: 'floe', color: 'float nn=texture2D(uNoise,vWP.xz*.4).r; float tp=smoothstep(.05,.1,vWP.y); diffuseColor.rgb=mix(vec3(.38,.68,.76),vec3(.93,.96,1.),tp*smoothstep(.3,.5,nn+.12));' });
  G.floeMesh = new THREE.InstancedMesh(g, m, Math.max(1, G.floes.length)); G.floeMesh.frustumCulled = false; G.floeMesh.castShadow = true; G.world.add(G.floeMesh);
}
function updateFloes(dt) { if (!G.floes || !G.place.snow) return; G.floes.forEach((f, i) => { const nx = f.x + f.vx * dt, nz = f.z + f.vz * dt; if (TER.s(nx, nz) > 5 && TER.ice(nx, nz) < .46) { f.x = nx; f.z = nz; } else { f.vx *= -1; f.vz *= -1; } f.vx = damp(f.vx, clamp(f.vx, -.03, .03), .3, dt); f.vz = damp(f.vz, clamp(f.vz, -.03, .03), .3, dt); f.a += dt * .01 * Math.sin(f.ph); _o.position.set(f.x, waveY(f.x, f.z) * .7, f.z); _o.rotation.set(.02 * Math.sin(G.t * .7 + f.ph), f.a, .02 * Math.cos(G.t * .6 + f.ph)); _o.scale.set(f.r, 1, f.r); _o.updateMatrix(); G.floeMesh.setMatrixAt(i, _o.matrix); }); G.floeMesh.instanceMatrix.needsUpdate = true; }
function plantCliffs(r) { // stone columns, like the cliffs on the map
  const L = []; for (let a = Math.PI * .96; a < Math.PI * 2.04; a += .0085) for (let row = 0; row < 3; row++) { let q = 60; while (q < 118 && TER.s(Math.cos(a) * q, Math.sin(a) * q) > -.4 - row * 1.15) q += .5; const x = Math.cos(a) * q + r.range(-.4, .4), z = Math.sin(a) * q + r.range(-.4, .4), c = cliffAt(x, z); if (c < .25) continue; const top = (6 + row * 3.1 + 3.5 * noise2(x * .06, z * .06, 90) + r.range(-.9, .9)) * sstep(.2, .8, c), s = r.range(.75, 1.15); L.push({ x, z, y: top - 11, s: 22, sx: s, a: r() * 1, c: hex('#fff').multiplyScalar(r.range(.8, 1.12)) }); }
  const g = new THREE.CylinderGeometry(.92, 1, 1, 6, 1).toNonIndexed(); g.computeVertexNormals(); patches(g, rockMaterial('#8f8c84'), L, 400);
}
const woodMat = () => PL.wood || (PL.wood = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), { key: 'wood', color: 'float wg=texture2D(uNoise,vec2(vWP.x*.5+vWP.y*2.3,vWP.z*.5+vWP.y)*.9).g; diffuseColor.rgb*=.6+.8*wg; diffuseColor.rgb*=mix(.5,1.,smoothstep(.0,.35,vWP.y));' }));
function buildBridge(z) {
  let xa = TER.riverX(z), a = xa, b = xa; while (TER.s(a, z) > -1.5) a -= .5; while (TER.s(b, z) > -1.5) b += .5; const L = b - a, n = Math.floor(L / .42), parts = [], arch = k => .9 + 1.5 * Math.sin(k * Math.PI);
  for (let i = 0; i <= n; i++) { const k = i / n; parts.push(tinted(placed(new THREE.BoxGeometry(.36, .09, 2.3), lerp(a, b, k), arch(k) + noise2(i, 2, 3) * .015, z, 0, noise2(i, 1, 1) * .03, Math.atan2(arch(k + .01) - arch(k - .01), L * .02)), '#7d6246', () => .8 + .3 * hash2(i, 1, 1))); }
  for (const s of [-1.05, 1.05]) { const top = [], bot = []; for (let i = 0; i <= 14; i++) { const k = i / 14, x = lerp(a, b, k); top.push(V3(x, arch(k) + .95, z + s)); bot.push(V3(x, arch(k) - .12, z + s)); if (i % 2 === 0) parts.push(tinted(placed(new THREE.CylinderGeometry(.06, .07, 1.05, 6), x, arch(k) + .45, z + s), '#6a5038')); } parts.push(tinted(tubeGeo(top, .055, 6), '#836748'), tinted(tubeGeo(bot, .11, 6), '#5f4730')); for (const k of [.22, .78]) parts.push(tinted(placed(new THREE.CylinderGeometry(.12, .15, 5, 7), lerp(a, b, k), arch(k) - 2.4, z + s), '#54402c')); }
  const m = new THREE.Mesh(joined(parts), woodMat()); m.castShadow = true; G.world.add(m); G.bridge = { a, b, z };
  const p1 = lerp(a, b, .22), p2 = lerp(a, b, .78); for (const s of [-1.05, 1.05]) G.solids.push({ x0: a, z0: z + s, x1: p1, z1: z + s, r: .16 }, { x0: p2, z0: z + s, x1: b, z1: z + s, r: .16 }); // sail under the middle, not the low ends
}
function buildDock(P) { // a small jetty near the start
  let [x, z] = G.startAt, best = null; for (let a = 0; a < TAU; a += .08) for (let q = 4; q < 60; q += 1) { const px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (TER.s(px, pz) < -1) { if (!best || q < best.q) best = { q, a, x: px, z: pz }; break; } } if (!best || best.q < 8) return;
  const parts = [], L = Math.min(9, best.q - 5.5), ca = -Math.cos(best.a), sa = -Math.sin(best.a), ry = Math.atan2(-sa, ca); const at = (u, v) => [best.x + ca * u - sa * v, best.z + sa * u + ca * v];
  for (let u = -1.5; u < L; u += .3) { const [px, pz] = at(u, 0); parts.push(tinted(placed(new THREE.BoxGeometry(.27, .07, 1.6), px, .55 + noise2(u, 0, 1) * .02, pz, 0, ry + noise2(u, 3, 2) * .03, 0), '#8a7050', () => .75 + .35 * hash2(Math.round(u * 9), 2, 2))); }
  for (let u = 0; u < L; u += 2.6) for (const v of [-.85, .85]) { const [px, pz] = at(u, v), d = TER.depth(px, pz) + .6; parts.push(tinted(placed(new THREE.CylinderGeometry(.09, .1, d + .95, 7), px, .95 - (d + .95) / 2 + .1, pz), '#5a4632')); }
  const m = new THREE.Mesh(joined(parts), woodMat()); m.castShadow = m.receiveShadow = true; G.world.add(m); const e = at(L, 0); G.dock = { x: e[0], z: e[1], bx: best.x, bz: best.z }; const i0 = at(-1.5, 0), i1 = at(L - .75, 0); G.solids.push(G.dock.solid = { x0: i0[0], z0: i0[1], x1: i1[0], z1: i1[1], r: .92 });
}
function buildFallsRock(x, z, a, r) { const y = TER.h(x, z), L = []; for (let i = 0; i < 34; i++) { const s = r.range(1.6, 3.4), u = r.range(-8, 8), h = Math.max(0, 8 - Math.abs(u) * .55) * r(), b = r.range(1, 5); L.push({ x: x + Math.cos(a) * u - Math.sin(a) * b, z: z - Math.sin(a) * u - Math.cos(a) * b, y: y + h, s, sx: s * 1.2, a: r() * TAU }); } patches(rockGeo(3), rockMaterial('#7d7a74'), L, 400); const f = makeWaterfall(x + Math.sin(a) * .2, z + Math.cos(a) * .2, 3.2, 8.5, a, 1.6); }
