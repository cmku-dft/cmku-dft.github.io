import * as THREE from 'three';
import { ELEMENTS, GROUPS, STRUCTURES, buildAtoms, cellPlanes, neighbours, resetNeighbours, countCell, buildHoles, countHoles, latticeVectors, toCart, hullFaces, dist } from './structures.js';
import { readStructure, coordination } from './importer.js';

const TEXT = {
  tagline: ['โครงสร้างผลึก 3 มิติ วัสดุศาสตร์ II สัปดาห์ที่ 4 และ 5', '3D crystal structures, Materials Science II, weeks 4 and 5'],
  fail: ['เบราว์เซอร์นี้แสดงภาพ 3 มิติไม่ได้ ลองเปิด WebGL หรือใช้ Chrome, Edge, Safari รุ่นใหม่', 'This browser cannot show 3D graphics. Turn on WebGL or use a recent Chrome, Edge or Safari.'],
  style: ['แบบภาพ', 'Style'], ball: ['ลูกบอล–แท่ง', 'Ball and stick'], fill: ['ทรงกลมเต็มขนาด', 'Space filling'], poly: ['รูปทรงหลายหน้า', 'Polyhedra'],
  cells: ['จำนวนเซลล์', 'Cells'], tool: ['เมื่อแตะอะตอม', 'Tap an atom to'], look: ['ดูเพื่อนบ้าน', 'See neighbours'], measure: ['วัดระยะ/มุม', 'Measure'],
  viewAlong: ['มองตามทิศ', 'View along'], reset: ['ตั้งต้น', 'Reset'], show: ['แสดง', 'Show'],
  bonds: ['พันธะ', 'Bonds'], cell: ['กรอบเซลล์', 'Cell frame'], labels: ['ชื่อธาตุ', 'Labels'], clip: ['ตัดที่ขอบเซลล์', 'Cut at cell faces'], persp: ['ทัศนมิติ', 'Perspective'], spin: ['หมุนเอง', 'Spin'],
  png: ['บันทึกภาพ PNG', 'Save PNG'], full: ['เต็มจอ', 'Full screen'],
  hintLook: ['ลากเพื่อหมุน เลื่อนล้อหรือถ่างนิ้วเพื่อซูม แตะอะตอมเพื่อดูเพื่อนบ้าน', 'Drag to rotate, scroll or pinch to zoom, tap an atom to see its neighbours'],
  hintMeasure: ['แตะ 2 อะตอมเพื่อวัดระยะ แตะตัวที่ 3 เพื่อวัดมุมที่อะตอมตัวกลาง', 'Tap 2 atoms for the distance, a 3rd for the angle at the middle atom'],
  cn: ['เลขโคออร์ดิเนชัน', 'Coordination'], cell1: ['ค่าคงตัวแลตทิซ', 'Lattice constant'], n: ['หน่วยสูตรต่อเซลล์ n′', 'Formula units n′'], perCell: ['อะตอมต่อเซลล์', 'Atoms per cell'],
  packing: ['การเรียงแอนไอออน', 'Anion packing'], touch: ['แนวที่ไอออนสัมผัส', 'Ions touch'], touchM: ['แนวที่อะตอมสัมผัส', 'Atoms touch'], apf: ['แฟกเตอร์การบรรจุ APF', 'Packing factor APF'], prism: ['หกเหลี่ยม', 'Hexagonal'],
  countP: ['นับอะตอมในเซลล์หกเหลี่ยม', 'Counting atoms in the hexagonal cell'], countPHint: ['มุมนับ ⅙ กลางฐานนับ ½ ภายในนับ 1', 'Corner ⅙, centre of base ½, inside 1'],
  sites: ['อะตอมในภาพ', 'Atoms shown'], toggle: ['แตะเพื่อซ่อนหรือแสดง', 'Tap to hide or show'],
  count: ['นับอะตอมในหนึ่งเซลล์', 'Counting atoms in one cell'], countHint: ['มุมนับ ⅛ ขอบ ¼ หน้า ½ ภายในนับ 1', 'Corner ⅛, edge ¼, face ½, inside 1'],
  holes: ['แสดงช่องว่าง', 'Show holes'], oct: ['ออกตะฮีดรัล', 'Octahedral'], tet: ['เตตระฮีดรัล', 'Tetrahedral'],
  hintHole: ['แตะช่องว่างเพื่อดูอะตอมที่ล้อมรอบ', 'Tap a hole to see the atoms around it'],
  countH: ['นับช่องว่างในหนึ่งเซลล์', 'Counting holes in one cell'],
  countHHint: ['ในเซรามิกหลายชนิด แอนไอออนอยู่ที่ตำแหน่งอะตอม FCC เหล่านี้ และแคตไอออนอยู่ในช่องว่าง เช่น NaCl เติมช่องออกตะฮีดรัลครบทุกช่อง ส่วน ZnS เติมช่องเตตระฮีดรัลครึ่งหนึ่ง', 'In many ceramics the anions take these FCC positions and the cations sit in the holes: NaCl fills every octahedral hole, ZnS fills half of the tetrahedral ones.'],
  also: ['สารอื่นที่มีโครงสร้างนี้', 'Same structure'], src: ['ข้อมูลโครงสร้าง', 'Structure data'],
  rad: ['รัศมีไอออน (CN 6) จาก Callister & Rethwisch, Table 12.3; Zn²⁺ จากปกใน', 'Ionic radii (CN 6): Callister & Rethwisch, Table 12.3; Zn²⁺ from the inside cover'],
  radC: ['รัศมีคาร์บอนเท่ากับครึ่งหนึ่งของความยาวพันธะ', 'Carbon radius is half the bond length'],
  radM: ['รัศมีอะตอมเท่ากับครึ่งหนึ่งของระยะเพื่อนบ้านใกล้สุด', 'Atomic radius is half the nearest-neighbour distance'],
  open: ['เปิดไฟล์ผลึก', 'Open a crystal file'], openHint: ['CIF, POSCAR, XYZ', 'CIF, POSCAR, XYZ'], mine: ['ไฟล์ที่เปิด', 'Opened files'], drop: ['วางไฟล์ที่นี่', 'Drop the file here'],
  closeFile: ['ปิดไฟล์นี้', 'Close this file'], local: ['ไฟล์อ่านในเบราว์เซอร์นี้เท่านั้น ไม่ถูกส่งออกไปที่ใด', 'The file is read in this browser only and is not sent anywhere'],
  sg: ['หมู่ปริภูมิ', 'Space group'], abc: ['ค่าคงตัวแลตทิซ', 'Lattice constants'], angles: ['มุมเซลล์', 'Cell angles'], vol: ['ปริมาตรเซลล์', 'Cell volume'], inCell: ['อะตอมในเซลล์', 'Atoms in the cell'], inMol: ['จำนวนอะตอม', 'Atoms'],
  bondT: ['ระยะพันธะสูงสุด (nm)', 'Longest bond (nm)'], bondHint: ['โปรแกรมเดาจากรัศมีอะตอม ปรับได้ถ้าพันธะขาดหรือเกิน และจะมีผลต่อ CN', 'Guessed from atomic radii. Change it if bonds are missing or extra; CN follows.'],
  radI: ['ขนาดทรงกลมคือรัศมีโคเวเลนต์ (Cordero et al., 2008) ไม่ใช่รัศมีไอออน', 'Sphere sizes are covalent radii (Cordero et al., 2008), not ionic radii'],
  n_block: ['ไฟล์มีหลายโครงสร้าง แสดงโครงสร้างแรก', 'The file holds several structures; the first one is shown'], n_frame: ['ไฟล์มีหลายเฟรม แสดงเฟรมแรก', 'The file holds several frames; the first one is shown'],
  n_noSym: ['ไฟล์ไม่มีรายการสมมาตร จึงแสดงเฉพาะอะตอมที่เขียนไว้ในไฟล์ อาจไม่ครบเซลล์', 'The file lists no symmetry operations, so only the atoms written in it are shown and the cell may be incomplete'],
  n_mixed: ['บางตำแหน่งมีหลายธาตุปนกัน แสดงเฉพาะธาตุที่มีมากที่สุด', 'Some sites hold a mix of elements; only the most common one is shown'], n_partial: ['บางตำแหน่งมีอะตอมไม่เต็ม (occupancy < 1) ภาพแสดงทุกตำแหน่งที่เป็นไปได้ จึงมีอะตอมมากกว่าจริง', 'Some sites are partly occupied. Every possible position is drawn, so there are more atoms than in the real crystal'],
  e_unknown: ['อ่านไฟล์นี้ไม่ได้ ใช้ได้กับ CIF, POSCAR/CONTCAR และ XYZ (จาก VESTA ให้เลือก Export Data เป็น CIF)', 'This file could not be read. Use CIF, POSCAR/CONTCAR or XYZ (in VESTA, choose Export Data and save as CIF)'],
  e_noAtoms: ['ไม่พบตำแหน่งอะตอมในไฟล์นี้', 'No atom positions were found in this file'], e_noCell: ['ไม่พบค่าคงตัวแลตทิซที่ใช้ได้ในไฟล์นี้', 'No usable lattice constants were found in this file'],
  e_species: ['POSCAR นี้ไม่มีชื่อธาตุ เพิ่มบรรทัดชื่อธาตุ เช่น Zn O เหนือบรรทัดจำนวนอะตอม', 'This POSCAR has no element names. Add a line such as Zn O above the line of atom counts'], e_short: ['ตำแหน่งอะตอมในไฟล์มีน้อยกว่าจำนวนที่ระบุ', 'The file has fewer atom positions than it says'],
  e_element: ['ไม่รู้จักชื่อธาตุ', 'Unknown element'], e_tooBig: ['โครงสร้างใหญ่เกินไป จำนวนอะตอมสูงสุดต่อเซลล์คือ', 'The structure is too large. Most atoms allowed per cell:'],
  cut: ['(อะตอมที่ขอบของแบบจำลอง เพื่อนบ้านจึงไม่ครบ)', '(edge of the model, so some neighbours are missing)'],
};
const $ = id => document.getElementById(id);
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
let lang = new URLSearchParams(location.search).get('lang') || store.get('crystal-lab-lang') || 'th';
if (lang !== 'en') lang = 'th';
const t = k => TEXT[k][lang === 'en' ? 1 : 0];
const tr = v => (v && v.th !== undefined ? v[lang] : v);
const nm = a => (a / 10).toFixed(3);

const HOLE = { oct: '#2a78d6', tet: '#1f9d6b' }; // colours of the two kinds of hole
const mine = []; // structures opened by the visitor; kept only while the page is open
const st = { s: STRUCTURES[0], rep: 0, style: 'ball', tool: 'look', hidden: new Set(), picked: [], holes: new Set((new URLSearchParams(location.search).get('holes') || '').split(',').filter(k => HOLE[k])), hole: null };
const opt = id => $(id).checked;

// ---------- three.js scene ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true }); } catch { $('fail').hidden = false; }
const scene = new THREE.Scene(); scene.background = new THREE.Color('#ffffff');
const root = new THREE.Group(), model = new THREE.Group(), marks = new THREE.Group();
root.add(model, marks); scene.add(root);
scene.add(new THREE.HemisphereLight('#ffffff', '#aab4c4', 2.1));
const key = new THREE.DirectionalLight('#ffffff', 2.0); key.position.set(-3, 5, 6); scene.add(key);
const camP = new THREE.PerspectiveCamera(26, 1, .1, 1000), camO = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 500);
const triad = new THREE.Scene(), triadRoot = new THREE.Group(), triadCam = new THREE.OrthographicCamera(-1.5, 1.5, 1.5, -1.5, -10, 10);
triad.add(triadRoot);
if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true; renderer.autoClear = false; }

const SPHERE = new THREE.SphereGeometry(1, 40, 28), SPHERE_LO = new THREE.SphereGeometry(1, 18, 12), DISC = new THREE.CircleGeometry(1, 56), CYL = new THREE.CylinderGeometry(1, 1, 1, 16);
const HOLE_GEO = { oct: new THREE.OctahedronGeometry(1), tet: new THREE.TetrahedronGeometry(1) }, SHARED = new Set([SPHERE, SPHERE_LO, DISC, CYL, ...Object.values(HOLE_GEO)]);
const V = a => new THREE.Vector3(...a), UP = new THREE.Vector3(0, 1, 0);
let fitR = 5, reach = 5; // radius framed by the camera (eases to its goal), farthest thing drawn
let atoms = [], holes = [], holeMeshes = [], spheres = null, bondsMesh = null, bondInfo = [], sprites = [], planes = [], localPlanes = [], centre = new THREE.Vector3(), radius = 5, zoom = 1, pan = new THREE.Vector2(), dirty = true, tween = null;

function clear(g) {
  g.traverse(o => { if (o.geometry && !SHARED.has(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  g.clear();
}
const colour = el => ELEMENTS[el].color;
const ionOf = el => st.s.ion?.[el] ?? ELEMENTS[el].ion;
const realR = el => st.s.r?.[el] ?? ELEMENTS[el].r;
function drawR(el) {
  if (st.style === 'fill') return realR(el);
  const r = st.s.mine ? Math.min(.62, Math.max(.2, .36 * realR(el))) : el === 'C' ? .32 : Math.max(.27, .4 * realR(el));
  return st.style === 'poly' ? r * .72 : r;
}
const BOND_R = .11;

// Cut view: where a cell face slices a sphere, draw the exact disc, trimmed by the other faces.
function addCuts() {
  const M = new THREE.Matrix4(), white = new THREE.Color('#ffffff'), out = new THREE.Vector3(0, 0, 1);
  const order = Object.keys(ELEMENTS).sort((a, b) => realR(b) - realR(a)); // overlapping ions: smaller one on top
  localPlanes.forEach((pl, k) => {
    const cut = atoms.map(a => ({ a, h: pl.distanceToPoint(V(a.p)) })).filter(o => Math.abs(o.h) < drawR(o.a.el) - .01);
    if (!cut.length) return;
    const m = new THREE.InstancedMesh(DISC, new THREE.MeshBasicMaterial({ clippingPlanes: planes.filter((p, i) => i !== k) }), cut.length);
    const q = new THREE.Quaternion().setFromUnitVectors(out, pl.normal.clone().negate());
    cut.forEach(({ a, h }, i) => {
      const r = drawR(a.el), p = V(a.p).addScaledVector(pl.normal, -h - .004 - .002 * order.indexOf(a.el));
      m.setMatrixAt(i, M.compose(p, q, new THREE.Vector3().setScalar(Math.sqrt(r * r - h * h)))); m.setColorAt(i, new THREE.Color(colour(a.el)).lerp(white, .4));
    });
    m.computeBoundingSphere(); model.add(m);
  });
}

function placeCyl(m, a, b, r) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  return m.compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(r, len, r));
}
function stick(a, b, r, color, extra = {}) {
  const m = new THREE.Mesh(CYL, new THREE.MeshPhongMaterial({ color, shininess: 40, ...extra }));
  m.matrixAutoUpdate = false; placeCyl(m.matrix, a, b, r); return m;
}
function hullMesh(pts, color, opacity, faces = hullFaces(pts)) {
  const pos = [], edges = [];
  for (const f of faces) {
    for (let i = 1; i < f.length - 1; i++) pos.push(...pts[f[0]], ...pts[f[i]], ...pts[f[i + 1]]);
    f.forEach((q, i) => edges.push(...pts[q], ...pts[f[(i + 1) % f.length]]));
  }
  return { pos, edges, color, opacity };
}
function addHulls(group, list, clipping) {
  const by = {};
  for (const h of list) { const b = by[h.color] ??= { pos: [], edges: [], opacity: h.opacity }; for (const v of h.pos) b.pos.push(v); for (const v of h.edges) b.edges.push(v); }
  for (const c in by) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(by[c].pos, 3)); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: c, transparent: true, opacity: by[c].opacity, side: THREE.DoubleSide, depthWrite: false, flatShading: true, clippingPlanes: clipping })));
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(by[c].edges, 3));
    group.add(new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(.55), clippingPlanes: clipping })));
  }
}
function ringOrder(P) { // walk around a ring: each step goes to the nearest corner not yet used
  const o = [0]; while (o.length < P.length) o.push(P.map((q, i) => i).filter(i => !o.includes(i)).sort((a, b) => dist(P[a], P[o.at(-1)]) - dist(P[b], P[o.at(-1)]))[0]);
  return o;
}

function build() {
  clear(model); sprites = []; bondsMesh = null; spheres = null; bondInfo = [];
  const s = st.s, rep = s.mol ? null : s.reps[st.rep];
  const all = buildAtoms(s, rep || undefined);
  const clipping = !s.mol && st.style === 'fill' && opt('clip');
  atoms = (clipping ? buildAtoms(s, rep, realR) : all).filter(a => !st.hidden.has(a.el));
  const box = new THREE.Box3().setFromPoints(all.map(a => V(a.p)));
  if (rep === 'prism') centre = new THREE.Vector3(0, 0, s.lattice.c / 2); else if (rep) { const vec = latticeVectors(s.lattice); centre = V(toCart(vec, rep.map(n => n / 2))); } else if (s.mol) box.getCenter(centre);
  radius = Math.max(...all.map(a => V(a.p).distanceTo(centre) + realR(a.el) * .75));
  if (s.mine && rep) { // keep the whole cell in view, but do not shrink a slab with much vacuum to a speck
    const vec = latticeVectors(s.lattice), far = Math.max(...[[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]].map(f => V(toCart(vec, f.map((v, i) => v * rep[i]))).distanceTo(centre)));
    radius = Math.max(radius, Math.min(far * 1.03, radius * 1.4));
  }

  localPlanes = clipping ? cellPlanes(s, rep).map(q => new THREE.Plane(V(q.n), q.d + .002)) : [];
  planes = localPlanes.map(p => p.clone());

  // polyhedra: cations keep all their anions, also those just outside the block
  const extra = [];
  if (st.style === 'poly') {
    const have = new Set(all.map(a => a.k)), hulls = [];
    for (const el of s.poly) if (!st.hidden.has(el)) for (const a of all.filter(x => x.el === el)) {
      const nb = neighbours(s, a).filter(n => n.draw);
      hulls.push(hullMesh(nb.map(n => n.p), colour(el), .5));
      for (const n of nb) if (!have.has(n.k)) { have.add(n.k); if (!st.hidden.has(n.el)) extra.push(n); }
    }
    if (s.faces) for (const f of s.faces) hulls.push(hullMesh(f.map(i => s.mol[i].slice(1)), '#5a3d9e', .55, [ringOrder(f.map(i => s.mol[i].slice(1)))]));
    addHulls(model, hulls, null);
    if (extra.length) radius = Math.max(radius, ...extra.map(a => V(a.p).distanceTo(centre) + .5));
  }
  atoms = atoms.concat(extra);

  // atoms
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color();
  if (atoms.length) {
    const cp = clipping ? planes : null;
    spheres = new THREE.InstancedMesh(atoms.length > 700 ? SPHERE_LO : SPHERE, new THREE.MeshPhongMaterial({ shininess: 70, specular: '#4a4a4a', clippingPlanes: cp }), atoms.length);
    atoms.forEach((a, i) => {
      M.compose(V(a.p), Q, new THREE.Vector3().setScalar(drawR(a.el)));
      spheres.setMatrixAt(i, M); spheres.setColorAt(i, C.set(colour(a.el)));
    });
    spheres.computeBoundingSphere(); model.add(spheres);
    if (clipping) addCuts();
  }

  // holes between the atoms, drawn as small solids of their own shape; full-size view: no larger than the real gap
  holes = []; holeMeshes = [];
  if (s.holes) for (const kind of st.holes) {
    const list = buildHoles(s, kind, rep), size = st.style === 'fill' ? list[0].d - realR(s.atoms[0][0]) : .4;
    const m = new THREE.InstancedMesh(HOLE_GEO[kind], new THREE.MeshPhongMaterial({ color: HOLE[kind], flatShading: true, shininess: 30 }), list.length);
    list.forEach((h, i) => { // turn each tetrahedron so its corners point at the atoms
      const flip = kind === 'tet' && !h.around.some(a => a.p.every((v, n) => v > h.p[n]));
      m.setMatrixAt(i, M.compose(V(h.p), flip ? new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2) : Q, new THREE.Vector3().setScalar(size)));
    });
    m.computeBoundingSphere(); m.userData.list = list; model.add(m); holeMeshes.push(m); holes.push(...list);
  }

  // bonds, each half in the colour of its atom
  if (opt('bonds') && st.style !== 'fill') {
    const at = new Map(atoms.map((a, i) => [a.k, i]));
    atoms.forEach((a, i) => { for (const n of neighbours(s, a)) { const j = at.get(n.k); if (n.draw && j !== undefined) bondInfo.push([i, j]); } });
    if (bondInfo.length) {
      bondsMesh = new THREE.InstancedMesh(CYL, new THREE.MeshPhongMaterial({ shininess: 40 }), bondInfo.length);
      bondInfo.forEach(([i, j], k) => {
        const a = V(atoms[i].p), b = V(atoms[j].p);
        bondsMesh.setMatrixAt(k, placeCyl(M, a, a.clone().add(b).multiplyScalar(.5), BOND_R * (holes.length ? .3 : st.style === 'poly' ? .7 : 1))); bondsMesh.setColorAt(k, C.set(colour(atoms[i].el)));
      });
      bondsMesh.computeBoundingSphere(); model.add(bondsMesh);
    }
  }

  // cell frame
  if (opt('cell')) {
    const line = [], push = (p, q) => line.push(...p, ...q);
    if (rep === 'prism') {
      const { a, c } = s.lattice, h = i => [a * Math.cos(i * Math.PI / 3), a * Math.sin(i * Math.PI / 3)];
      for (let i = 0; i < 6; i++) { push([...h(i), 0], [...h(i + 1), 0]); push([...h(i), c], [...h(i + 1), c]); push([...h(i), 0], [...h(i), c]); }
    } else if (rep) {
      const vec = latticeVectors(s.lattice), c = f => toCart(vec, f), [A, B, D] = rep;
      for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) push(c([i, j, 0]), c([i, j, D]));
      for (let i = 0; i <= A; i++) for (let k = 0; k <= D; k++) push(c([i, 0, k]), c([i, B, k]));
      for (let j = 0; j <= B; j++) for (let k = 0; k <= D; k++) push(c([0, j, k]), c([A, j, k]));
    } else if (s.box) {
      const h = s.box / 2;
      for (const x of [-h, h]) for (const y of [-h, h]) { push([x, y, -h], [x, y, h]); push([x, -h, y], [x, h, y]); push([-h, x, y], [h, x, y]); }
    }
    if (line.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(line, 3)); model.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#1e2733' }))); }
  }

  if (opt('labels')) for (const a of atoms) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(a.el), depthTest: true, transparent: true, clippingPlanes: null }));
    const h = Math.max(.62, Math.min(1, drawR(a.el))) * (st.style === 'poly' ? .8 : 1); sp.scale.set(h * 2, h, 1);
    sp.userData = { p: V(a.p), r: drawR(a.el) }; model.add(sp); sprites.push(sp);
  }
  model.position.copy(centre).negate(); marks.position.copy(model.position);
  st.picked = []; st.hole = null; mark(); dirty = true;
}

const texCache = {};
function labelTexture(text, color = '#111722') {
  return texCache[text + color] ??= (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.font = '600 84px "Bai Jamjuree", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.strokeText(text, 128, 66); x.fillStyle = color; x.fillText(text, 128, 66);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  })();
}

// ---------- picking: neighbours and measurement ----------
function tint(keep) { // fade everything except the atoms in `keep`
  if (!spheres) return;
  const C = new THREE.Color(), W = new THREE.Color('#ffffff');
  atoms.forEach((a, i) => spheres.setColorAt(i, C.set(colour(a.el)).lerp(W, keep && !keep.has(a.k) ? .74 : 0)));
  spheres.instanceColor.needsUpdate = true;
  if (bondsMesh) { bondInfo.forEach(([i], k) => bondsMesh.setColorAt(k, C.set(colour(atoms[i].el)).lerp(W, keep ? .78 : 0))); bondsMesh.instanceColor.needsUpdate = true; }
}
function halo(p, r) {
  const m = new THREE.Mesh(SPHERE, new THREE.MeshBasicMaterial({ color: '#5a3d9e', side: THREE.BackSide }));
  m.position.copy(V(p)); m.scale.setScalar(r + .1); marks.add(m);
}
function readout(text, on) { const e = $('readout'), sp = document.createElement('span'); sp.textContent = text; e.replaceChildren(sp); e.classList.toggle('on', !!on); }

function mark() {
  clear(marks); const P = st.picked, s = st.s; dirty = true; reach = radius;
  if (st.hole) return markHole(st.hole);
  if (!P.length) { tint(null); readout(t(st.tool === 'measure' ? 'hintMeasure' : holes.length ? 'hintHole' : 'hintLook')); return; }
  const ion = ionOf;
  if (st.tool === 'look') {
    const a = P[0], nb = neighbours(s, a), shown = new Set(atoms.map(x => x.k));
    tint(new Set([a.k, ...nb.map(n => n.k)]));
    halo(a.p, drawR(a.el));
    for (const n of nb) {
      if (!shown.has(n.k)) { // neighbour in the next cell
        const m = new THREE.Mesh(SPHERE, new THREE.MeshPhongMaterial({ color: colour(n.el), transparent: true, opacity: .6 }));
        m.position.copy(V(n.p)); m.scale.setScalar(drawR(n.el)); marks.add(m);
        reach = Math.max(reach, V(n.p).distanceTo(centre) + drawR(n.el));
      }
      if (st.style !== 'fill') { const A = V(a.p), B = V(n.p), mid = A.clone().add(B).multiplyScalar(.5); marks.add(stick(A, mid, BOND_R * 1.15, colour(a.el)), stick(mid, B, BOND_R * 1.15, colour(n.el))); }
    }
    if (nb.length > 3 && st.style !== 'fill') { const list = [hullMesh(nb.map(n => n.p), '#5a3d9e', .13)]; addHulls(marks, list, null); }
    const by = {}; nb.forEach(n => (by[n.el] ??= []).push(n.d));
    const parts = Object.entries(by).map(([el, d]) => {
      const lo = nm(Math.min(...d)), hi = nm(Math.max(...d)), D = lo === hi ? lo : `${lo}–${hi}`;
      return lang === 'en' ? `${d.length} ${ion(el)} at ${D} nm` : `${ion(el)} ${d.length} ตัว ที่ระยะ ${D} nm`;
    }).join(lang === 'en' ? ' and ' : ' และ ');
    const full = s.cn.find(c => c[0] === a.el)?.[1], short = s.edge && nb.length < full;
    if (!nb.length) readout(`${ion(a.el)}: CN = 0`, true);
    else readout(`${ion(a.el)}: ${parts}, CN = ${nb.length}${short ? ' ' + t('cut') : ''}`, true);
  } else {
    tint(null); P.forEach(a => halo(a.p, drawR(a.el)));
    for (let i = 1; i < P.length; i++) { const l = stick(V(P[i - 1].p), V(P[i].p), .07, '#5a3d9e', { depthTest: false, transparent: true }); l.renderOrder = 5; marks.add(l); }
    const names = P.map(a => a.el).join('–');
    if (P.length === 1) readout(`${ion(P[0].el)}: ${lang === 'en' ? 'tap another atom' : 'แตะอะตอมอีกตัว'}`, true);
    if (P.length === 2) readout(`${names}  ${nm(dist(P[0].p, P[1].p))} nm`, true);
    if (P.length === 3) {
      const u = V(P[0].p).sub(V(P[1].p)), v = V(P[2].p).sub(V(P[1].p));
      readout(`${names}  ${(u.angleTo(v) * 180 / Math.PI).toFixed(1)}°   (${nm(u.length())}, ${nm(v.length())} nm)`, true);
    }
  }
}
function markHole(h) { // the atoms around one hole and the solid they form
  const shown = new Set(atoms.map(a => a.k)), el0 = h.around[0].el, c = HOLE[h.kind];
  tint(new Set(h.around.map(a => a.k)));
  for (const a of h.around) if (!shown.has(a.k)) { // atom in the next cell
    const m = new THREE.Mesh(SPHERE, new THREE.MeshPhongMaterial({ color: colour(a.el), transparent: true, opacity: .6 }));
    m.position.copy(V(a.p)); m.scale.setScalar(drawR(a.el)); marks.add(m); reach = Math.max(reach, V(a.p).distanceTo(centre) + drawR(a.el));
  }
  if (st.style !== 'fill') {
    const P = h.around.map(a => a.p); addHulls(marks, [hullMesh(P, c, .38)], null);
    for (const f of hullFaces(P)) f.forEach((q, i) => { const w = f[(i + 1) % f.length]; if (q < w) marks.add(stick(V(P[q]), V(P[w]), .05, c)); });
  }
  const n = h.around.length, d = nm(h.d), share = ['1', '½', '¼', '⅛'][h.on];
  const where = lang === 'en' ? ['inside the cell', 'on a face', 'on an edge', 'at a corner'][h.on] : ['อยู่ภายในเซลล์', 'อยู่ที่หน้า', 'อยู่ที่ขอบ', 'อยู่ที่มุม'][h.on];
  readout(lang === 'en' ? `${t(h.kind)} hole: ${n} ${ionOf(el0)} around it at ${d} nm, ${where}, counts ${share}` : `ช่อง${t(h.kind)}: มี ${ionOf(el0)} ล้อมรอบ ${n} ตัว ที่ระยะ ${d} nm ${where} นับ ${share}`, true);
}
function toggleHole(kind) {
  const on = !st.holes.has(kind); if (on) st.holes.add(kind); else st.holes.delete(kind);
  drawBar(); build();
  if (on && st.tool === 'look') { st.hole = holes.find(h => h.kind === kind && dist(h.f, st.s.holes[kind].first) < 1e-6) || null; mark(); }
}
const ray = new THREE.Raycaster();
function pick(x, y) {
  if (!spheres && !holeMeshes.length) return;
  const b = $('gl').getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), camera());
  const hit = spheres && ray.intersectObject(spheres).find(h => planes.every(p => p.distanceToPoint(h.point) >= -1e-3));
  const gap = st.tool === 'look' && ray.intersectObjects(holeMeshes)[0], old = st.hole; st.hole = null;
  if (gap && !(hit && hit.distance < gap.distance)) { const h = gap.object.userData.list[gap.instanceId]; st.picked = []; st.hole = h === old ? null : h; return mark(); }
  const a = hit && atoms[hit.instanceId];
  if (!a) st.picked = [];
  else if (st.tool === 'look') st.picked = st.picked[0] === a ? [] : [a];
  else if (st.picked.length === 3) st.picked = [a];
  else if (st.picked.at(-1) !== a) st.picked = [...st.picked, a];
  mark();
}

// ---------- camera and orientation ----------
const camera = () => (opt('persp') ? camP : camO);
function orient(dir, up) { // rotate the crystal so that `dir` points at the viewer
  const z = V(dir).normalize(), y0 = V(up || (Math.abs(z.z) > .98 ? [0, 1, 0] : [0, 0, 1]));
  const x = new THREE.Vector3().crossVectors(y0, z).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)).invert();
}
const homeDir = () => st.s.view || [1, .38, .3];
function home(jump) { zoom = 1; pan.set(0, 0); go(orient(homeDir()), jump); }
function go(q, jump) {
  if (jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { root.quaternion.copy(q); tween = null; } else tween = { from: root.quaternion.clone(), to: q, t0: performance.now() };
  dirty = true;
}
function rotate(dx, dy) { tween = null; root.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(dy, dx, 0))); dirty = true; }
function setZoom(z) { zoom = Math.min(6, Math.max(.4, z)); dirty = true; }

const goalR = () => Math.max(radius * (st.s.mine && st.s.lattice ? 1 : st.s.lattice || st.s.box ? .9 : 1.06), reach > radius ? reach * 1.14 : 0);
function frame(w, h, target) {
  const aspect = w / h, half = Math.min(1, aspect), R = fitR / zoom;
  const tan = Math.tan(camP.fov * Math.PI / 360), d = Math.max(R / (Math.sin(Math.atan(tan * half))), reach * 1.02 + .2);
  camP.aspect = aspect; camP.position.set(-pan.x, -pan.y, d); camP.near = Math.max(.1, d - reach * 1.6); camP.far = d + reach * 1.6; camP.updateProjectionMatrix();
  const H = R / half; camO.left = -H * aspect; camO.right = H * aspect; camO.top = H; camO.bottom = -H; camO.position.set(-pan.x, -pan.y, 0); camO.updateProjectionMatrix();
  root.updateMatrixWorld(true); camera().updateMatrixWorld(true);
  localPlanes.forEach((p, i) => planes[i].copy(p).applyMatrix4(model.matrixWorld));
  if (sprites.length) { // put each label on the side of the atom that faces the viewer
    const inv = root.quaternion.clone().invert(), cam = camera().position.clone().applyQuaternion(inv).add(centre), par = new THREE.Vector3(0, 0, 1).applyQuaternion(inv);
    for (const sp of sprites) { const u = sp.userData, n = opt('persp') ? cam.clone().sub(u.p).normalize() : par; sp.position.copy(u.p).addScaledVector(n, u.r + .08); }
  }
  renderer.setViewport(0, 0, w, h); renderer.setScissorTest(false); renderer.clear(); renderer.render(scene, camera());
  if (!st.s.mol) {
    const sz = target || Math.min(104, w * .24); triadRoot.quaternion.copy(root.quaternion);
    renderer.clearDepth(); renderer.setViewport(4, 4, sz, sz); renderer.render(triad, triadCam); renderer.setViewport(0, 0, w, h);
  }
}
function buildTriad() {
  clear(triadRoot); if (st.s.mol) return;
  latticeVectors(st.s.lattice).forEach((v, i) => {
    const d = V(v).normalize(), c = ['#c8372b', '#2f8a43', '#2f62c4'][i], m = c => new THREE.MeshBasicMaterial({ color: c });
    const shaft = new THREE.Mesh(CYL, m(c)); shaft.matrixAutoUpdate = false; placeCyl(shaft.matrix, new THREE.Vector3(), d.clone().multiplyScalar(.75), .045);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.12, .28, 16), m(c)); tip.position.copy(d).multiplyScalar(.85); tip.quaternion.setFromUnitVectors(UP, d);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture('abc'[i], c), depthTest: false })); sp.scale.set(1.1, .55, 1); sp.position.copy(d).multiplyScalar(1.22);
    triadRoot.add(shaft, tip, sp);
  });
}

let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(60, now - last); last = now;
  if (tween) { const k = Math.min(1, (now - tween.t0) / 420), e = k * k * (3 - 2 * k); root.quaternion.slerpQuaternions(tween.from, tween.to, e); if (k === 1) tween = null; dirty = true; }
  else if (opt('spin') && !ptr.size) { root.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), dt * .0004)); dirty = true; }
  const goal = goalR(); if (Math.abs(goal - fitR) > .002 * goal) { fitR += (goal - fitR) * Math.min(1, dt * .012); dirty = true; }
  if (!dirty) return; dirty = false;
  const e = $('stage'); if (e.clientWidth && e.clientHeight) frame(e.clientWidth, e.clientHeight);
}

// ---------- pointer, wheel, keyboard ----------
const ptr = new Map(); let moved = 0, pinch = 0;
const cv = $('gl');
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (!ptr.size) moved = 0; ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  const unit = 2 * radius / zoom / Math.min(cv.clientWidth, cv.clientHeight);
  if (ptr.size === 2) {
    const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) setZoom(zoom * d / pinch); pinch = d; pan.x += dx / 2 * unit; pan.y -= dy / 2 * unit; moved = 99;
  } else if (e.buttons & 6 || e.shiftKey) { pan.x += dx * unit; pan.y -= dy * unit; dirty = true; } else if (moved > 4) rotate(dx * .009, dy * .009);
});
const up = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && !ptr.size && moved <= 6 && e.button === 0) pick(e.clientX, e.clientY); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom * Math.exp(-e.deltaY * (e.deltaMode ? .03 : .0012))); }, { passive: false });
cv.addEventListener('keydown', e => {
  const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key];
  if (k) rotate(...k); else if (e.key === '+' || e.key === '=') setZoom(zoom * 1.15); else if (e.key === '-') setZoom(zoom / 1.15); else if (e.key === 'Escape' && (st.picked.length || st.hole)) { st.picked = []; st.hole = null; mark(); } else return;
  e.preventDefault();
});

// ---------- panels ----------
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const press = (box, v) => $(box).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));

function drawList() {
  const open = el('button', { type: 'button', id: 'open', onclick: () => $('file').click() }, el('b', { textContent: t('open') }), el('span', { textContent: t('openHint') }));
  const groups = mine.length ? [{ id: 'mine', name: { th: TEXT.mine[0], en: TEXT.mine[1] } }, ...GROUPS] : GROUPS;
  $('list').replaceChildren(open, ...groups.flatMap(g => [el('h2', { textContent: tr(g.name) }), ...[...mine, ...STRUCTURES].filter(s => s.group === g.id).map(s => {
    const b = el('button', { type: 'button', onclick: () => choose(s, true) }, ...(s.f === 'C' ? [el('b', { textContent: tr(s.name) })] : [el('b', { textContent: s.f }), el('span', { textContent: tr(s.name) })]));
    b.setAttribute('aria-current', s === st.s); return b;
  })]));
}
function siteList(els) {
  const ion = ionOf;
  return el('ul', { className: 'sites' }, ...els.map(e => {
    const i = el('i'); i.style.background = colour(e);
    const b = el('button', { type: 'button', onclick: () => { st.hidden.has(e) ? st.hidden.delete(e) : st.hidden.add(e); b.setAttribute('aria-pressed', !st.hidden.has(e)); build(); } }, i, el('b', { textContent: ion(e) }), el('small', { textContent: `r = ${nm(realR(e))} nm` }));
    b.setAttribute('aria-pressed', !st.hidden.has(e)); return el('li', {}, b);
  }));
}
function drawMine() { // panel for a file the visitor opened
  const s = st.s, dl = el('dl'), row = (k, v) => v && dl.append(el('dt', { textContent: t(k) }), el('dd', { textContent: v })), L = s.lattice, n = (s.mol || s.atoms).length;
  row('sg', s.sg);
  if (L) {
    row('abc', [`a = ${nm(L.a)}`, `b = ${nm(L.b)}`, `c = ${nm(L.c)} nm`].join(', '));
    row('angles', `α = ${L.alpha.toFixed(1)}°, β = ${L.beta.toFixed(1)}°, γ = ${L.gamma.toFixed(1)}°`);
    const [a, b, c] = L.vec.map(V); row('vol', `${Math.abs(a.dot(b.clone().cross(c)) / 1000).toFixed(4)} nm³`);
  }
  row(L ? 'inCell' : 'inMol', s.els.length > 1 ? `${n} (${s.els.map(e => `${e} ${s.count0[e]}`).join(', ')})` : String(n));
  row('cn', s.cn.map(([e, c]) => (s.els.length > 1 ? `${e} ${c}` : c)).join(', '));
  const redo = () => { resetNeighbours(s); s.cn = coordination(s); const y = $('info').scrollTop, f = document.activeElement?.id; drawInfo(); build(); $('info').scrollTop = y; if (f) $(f)?.focus(); };
  const bonds = el('div', { className: 'pairs' }, ...s.pairs.map(p => {
    const name = `${p.a}–${p.b}`, on = el('input', { type: 'checkbox', checked: p.on, id: `on-${name}`, onchange: () => { p.on = on.checked; redo(); } });
    const max = el('input', { type: 'number', id: `max-${name}`, min: 0, max: .6, step: .005, value: (p.max / 10).toFixed(3), onchange: () => { const v = Math.min(6, Math.max(0, parseFloat(max.value) * 10)); if (v >= 0) { p.max = v; p.on = v > 0; redo(); } } });
    max.setAttribute('aria-label', `${name}: ${t('bondT')}`);
    return el('div', {}, el('label', {}, on, name), max);
  }));
  const out = [el('h2', { textContent: s.f }), el('p', { className: 'file', textContent: s.name }), ...s.notes.map(k => el('p', { className: 'note', textContent: t('n_' + k) })), dl, el('h3', { textContent: t('sites') }), siteList(s.els)];
  if (s.els.length > 1) out.push(el('p', { className: 'hint', textContent: t('toggle') }));
  if (s.pairs.length) out.push(el('h3', { textContent: t('bondT') }), bonds, el('p', { className: 'hint', textContent: t('bondHint') }));
  out.push(el('p', { className: 'src', textContent: `${t(s.metal ? 'radM' : 'radI')}. ${t('local')}` }), el('button', { type: 'button', className: 'plain', textContent: t('closeFile'), onclick: () => { mine.splice(mine.indexOf(s), 1); choose(mine[0] || STRUCTURES.find(x => x.id === 'NaCl'), true); } }));
  $('info').replaceChildren(...out);
}
function drawInfo() {
  if (st.s.mine) return drawMine();
  const s = st.s, dl = el('dl'), row = (k, v) => v && dl.append(el('dt', { textContent: t(k) }), el('dd', { textContent: v }));
  const ion = ionOf;
  row('cn', s.cn.map(([e, n]) => (s.cn.length > 1 ? `${ion(e)} ${n}` : `${n}`)).join(', '));
  if (s.lattice) row('cell1', s.lattice.gamma === 90 ? `a = ${nm(s.lattice.a)} nm` : `a = ${nm(s.lattice.a)}, c = ${nm(s.lattice.c)} nm`);
  row('n', s.n); row('perCell', tr(s.perCell)); row('apf', s.apf); row('packing', tr(s.packing)); row(s.metal ? 'touchM' : 'touch', tr(s.touch));
  const els = [...new Set((s.mol || s.atoms).map(a => a[0]))], carbon = els[0] === 'C';
  const sites = siteList(els);
  const out = [el('h2', { textContent: s.f === 'C' ? tr(s.name) : s.f }), el('p', { textContent: s.f === 'C' ? 'C' : tr(s.name) }), el('p', { textContent: tr(s.text) }), dl,
    el('h3', { textContent: t('sites') }), sites];
  if (els.length > 1) out.push(el('p', { className: 'hint', textContent: t('toggle') }));
  if (s.count) out.push(el('h3', { textContent: t('countP') }), el('p', { textContent: `${ion(els[0])}: ${s.count}` }), el('p', { className: 'hint', textContent: t('countPHint') }));
  else if (s.lattice) {
    const lab = ['', '½', '¼', '⅛'], c = countCell(s);
    out.push(el('h3', { textContent: t('count') }), ...els.map(e => {
      const parts = [3, 2, 1, 0].filter(k => c[e].n[k]).map(k => (k ? `${c[e].n[k]}×${lab[k]}` : `${c[e].n[0]}`)).join(' + ');
      return el('p', { textContent: `${ion(e)}: ${parts === String(c[e].total) ? parts : `${parts} = ${c[e].total}`}` });
    }), el('p', { className: 'hint', textContent: t('countHint') }));
  }
  if (s.holes) {
    const c0 = countCell(s)[els[0]].total;
    out.push(el('h3', { textContent: t('countH') }), ...Object.keys(HOLE).map(kind => {
      const c = countHoles(s, kind), lab = ['', '×½', '×¼', '×⅛'], sum = [3, 2, 1, 0].filter(k => c.n[k]).map(k => c.n[k] + lab[k]).join(' + '), per = c.total / c0;
      const b = el('b', { textContent: t(kind) }); b.style.color = HOLE[kind];
      return el('p', {}, b, `: ${sum === String(c.total) ? sum : `${sum} = ${c.total}`} ${lang === 'en' ? `(${per} per atom)` : `(${per} ช่องต่ออะตอม)`}`);
    }), el('p', { className: 'hint', textContent: t('countHHint') }));
  }
  if (s.also) out.push(el('h3', { textContent: t('also') }), el('p', { textContent: s.also }));
  out.push(el('p', { className: 'src', textContent: `${t('src')}: ${tr(s.src)}. ${t(s.metal ? 'radM' : carbon ? 'radC' : 'rad')}` }));
  $('info').replaceChildren(...out);
}
function drawBar() {
  const s = st.s, reps = s.reps || [];
  $('repBox').hidden = !reps.length;
  $('rep').replaceChildren(...reps.map((r, i) => { const b = el('button', { type: 'button', textContent: r === 'prism' ? t('prism') : r.join('×'), onclick: () => { st.rep = i; press('rep', i); build(); } }); b.dataset.v = i; return b; }));
  const L = s.lattice, vec = L && latticeVectors(L), near = (a, b) => Math.abs(a - b) < 1e-3, cubic = L && L.gamma && near(L.gamma, 90) && near(L.alpha ?? 90, 90) && near(L.beta ?? 90, 90) && near(L.a, L.b) && near(L.a, L.c);
  const dirs = !L ? [] : [['a', vec[0]], ['b', vec[1]], ['c', vec[2]], ...(cubic ? [['[110]', [1, 1, 0]], ['[111]', [1, 1, 1]]] : [])];
  if (s.mol) dirs.push(['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]);
  $('view').replaceChildren(el('button', { type: 'button', textContent: t('reset'), onclick: () => home() }), ...dirs.map(([n, d]) => el('button', { type: 'button', textContent: n, className: n[0] === '[' ? 'miller' : '', onclick: () => { pan.set(0, 0); go(orient(d)); } })));
  $('holeBox').hidden = !s.holes; $('holes').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', st.holes.has(b.dataset.v)));
  const noPoly = !s.poly.length && !s.faces, pb = $('style').querySelector('[data-v=poly]'); pb.hidden = noPoly;
  if (noPoly && st.style === 'poly') st.style = 'ball';
  $('style').querySelector('[data-v=fill]').style.borderRadius = noPoly ? '0 4px 4px 0' : '';
  $('clip').disabled = !!s.mol || st.style !== 'fill'; $('bonds').disabled = st.style === 'fill'; $('cell').disabled = !!s.mol && !s.box;
  press('style', st.style); press('rep', st.rep); press('tool', st.tool);
}
function words() {
  document.documentElement.lang = lang; $('lang').textContent = lang === 'th' ? 'English' : 'ภาษาไทย'; $('lang').lang = lang === 'th' ? 'en' : 'th';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  drawList(); drawInfo(); drawBar(); mark();
}
function choose(s, link) {
  notice(''); if (s.mine) history.replaceState(null, '', location.pathname + location.search); else if (link) history.replaceState(null, '', '#' + s.id);
  st.s = s; st.rep = s.rep || 0; st.hidden.clear(); st.style = s.style || (st.s0Style ?? 'ball');
  drawList(); drawInfo(); drawBar(); buildTriad(); build(); fitR = goalR(); home(true);
  const cur = $('list').querySelector('[aria-current=true]'), L = $('list'); // keep the chosen item in view
  if (cur) { if (L.scrollWidth > L.clientWidth) L.scrollLeft = cur.offsetLeft - L.offsetLeft - L.clientWidth / 2 + cur.offsetWidth / 2; }
  cv.setAttribute('aria-label', `${s.f} ${tr(s.name)}`);
}

$('style').onclick = e => { const v = e.target.dataset?.v; if (v) { st.style = st.s0Style = v; drawBar(); build(); } };
$('holes').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) toggleHole(v); };
$('tool').onclick = e => { const v = e.target.dataset?.v; if (v) { st.tool = v; st.picked = []; st.hole = null; press('tool', v); mark(); } };
for (const id of ['bonds', 'cell', 'labels', 'clip']) $(id).onchange = build;
$('persp').onchange = $('spin').onchange = () => { dirty = true; };
$('lang').onclick = () => { lang = lang === 'th' ? 'en' : 'th'; store.set('crystal-lab-lang', lang); words(); };
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $('viewer').requestFullscreen());
$('png').onclick = () => {
  const w = $('stage').clientWidth, h = $('stage').clientHeight, pr = renderer.getPixelRatio();
  renderer.setPixelRatio(Math.min(4, 2400 / w)); renderer.setSize(w, h, false); frame(w, h);
  cv.toBlob(b => { const a = el('a', { href: URL.createObjectURL(b), download: `${st.s.id}.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); dirty = true;
};
// ---------- opening files ----------
function notice(text) { $('notice').textContent = text; $('notice').hidden = !text; }
async function openFiles(files) {
  let last = null, bad = '';
  for (const f of files) {
    try {
      if (f.size > 3e7) throw Object.assign(new Error(), { code: 'tooBig', detail: 4000 });
      const s = readStructure(f.name, await f.text()), i = mine.findIndex(m => m.name === s.name); if (i >= 0) mine[i] = s; else mine.push(s); last = s;
    } catch (e) { if (!e.code) console.error(e); bad = `${f.name}: ${t('e_' + (TEXT['e_' + e.code] ? e.code : 'unknown'))}${e.detail ? ' ' + e.detail : ''}`; }
  }
  if (last) choose(last); if (bad) notice(bad);
}
$('file').onchange = e => { openFiles([...e.target.files]); e.target.value = ''; };
let depth = 0; const hasFile = e => [...(e.dataTransfer?.types || [])].includes('Files');
addEventListener('dragenter', e => { if (hasFile(e)) { depth++; $('drop').hidden = false; } });
addEventListener('dragleave', e => { if (hasFile(e) && --depth <= 0) { depth = 0; $('drop').hidden = true; } });
addEventListener('dragover', e => { if (hasFile(e)) e.preventDefault(); });
addEventListener('drop', e => { if (!hasFile(e)) return; e.preventDefault(); depth = 0; $('drop').hidden = true; openFiles([...e.dataTransfer.files]); });
const fromHash = () => STRUCTURES.find(s => s.id.toLowerCase() === location.hash.slice(1).toLowerCase());
addEventListener('hashchange', () => { const s = fromHash(); if (s) choose(s); });

if (renderer) {
  new ResizeObserver(() => { renderer.setSize($('stage').clientWidth, $('stage').clientHeight, false); const e = $('stage'); if (e.clientWidth && e.clientHeight) frame(e.clientWidth, e.clientHeight); }).observe($('stage'));
  st.s = fromHash() || STRUCTURES.find(s => s.id === 'NaCl'); words(); choose(st.s); requestAnimationFrame(loop);
  document.fonts?.load('600 20px "Bai Jamjuree"').then(() => { for (const k in texCache) delete texCache[k]; buildTriad(); if (opt('labels')) build(); dirty = true; });
} else words();
