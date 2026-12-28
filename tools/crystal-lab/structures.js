// Crystal data and geometry for Crystal Lab. No rendering code here, so it can be checked with Node.
// Lengths are in angstrom internally; the page shows nm (1 nm = 10 angstrom).

// r = radius used for the space-filling view.
// Ionic radii: Callister & Rethwisch 9e, Table 12.3 (CN 6); Zn2+ from the inside-cover table.
export const ELEMENTS = {
  Na: { ion: 'Na⁺', r: 1.02, color: '#e9b52b' },
  Cl: { ion: 'Cl⁻', r: 1.81, color: '#4caf62' },
  Cs: { ion: 'Cs⁺', r: 1.70, color: '#7a5cc9' },
  Zn: { ion: 'Zn²⁺', r: 0.74, color: '#7484ad' },
  S:  { ion: 'S²⁻', r: 1.84, color: '#efcb35' },
  Ca: { ion: 'Ca²⁺', r: 1.00, color: '#3f7fd6' },
  F:  { ion: 'F⁻', r: 1.33, color: '#9fd3a4' },
  K:  { ion: 'K⁺', r: 1.38, color: '#8a58c4' },
  O:  { ion: 'O²⁻', r: 1.40, color: '#dc4433' },
  Ba: { ion: 'Ba²⁺', r: 1.36, color: '#3a9c78' },
  Ti: { ion: 'Ti⁴⁺', r: 0.61, color: '#4b87c9' },
  Mg: { ion: 'Mg²⁺', r: 0.72, color: '#f09a2e' },
  Al: { ion: 'Al³⁺', r: 0.53, color: '#6ba6d6' },
  Si: { ion: 'Si⁴⁺', r: 0.40, color: '#3f66b8' },
  C:  { ion: 'C', r: 0.77, color: '#50565f' },
  Fe: { ion: 'Fe', r: 1.2412, color: '#b5653a' },
};

const FCC = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]];
const mod1 = v => { const m = ((v % 1) + 1) % 1; return m > 1 - 1e-6 ? 0 : m; };
const fcc = (el, list) => list.flatMap(p => FCC.map(t => [el, ...p.map((v, i) => mod1(v + t[i]))]));
// Holes between the atoms of an FCC array: octahedral at the cell centre and edge centres, tetrahedral in the 8 small cubes.
// first = the hole picked when that kind is switched on.
const FCC_HOLES = {
  oct: { at: FCC.map(t => t.map(v => mod1(v + .5))), first: [.5, .5, .5] },
  tet: { at: [.25, .75].flatMap(x => [.25, .75].flatMap(y => [.25, .75].map(z => [x, y, z]))), first: [.75, .75, .75] },
};
const T4 = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
const cubic = a => ({ a, b: a, c: a, gamma: 90 });
const CUBE_REPS = [[1, 1, 1], [2, 2, 2], [3, 3, 3]];

// Spinel, Fd-3m, Mg on 8a at the origin. Oxygen parameter u = 0.26264 is quoted for origin choice 2.
function spinel(u) {
  const o = T4.map(t => t.map(v => -v * (u - 1 / 8))); // four O around the Mg at the origin
  return [
    ...fcc('Mg', [[0, 0, 0], [.25, .25, .25]]),
    ...fcc('Al', [[5 / 8, 5 / 8, 5 / 8], [5 / 8, 7 / 8, 7 / 8], [7 / 8, 5 / 8, 7 / 8], [7 / 8, 7 / 8, 5 / 8]]),
    ...fcc('O', [...o, ...o.map(p => p.map(v => .25 - v))]),
  ];
}

function c60() { // truncated icosahedron: 0.145 nm around pentagons, 0.140 nm between hexagons
  const g = (1 + Math.sqrt(5)) / 2, V = [];
  for (const s of [-1, 1]) for (const t of [-g, g]) V.push([0, s, t], [s, t, 0], [t, 0, s]);
  const L = 2 * 1.45 + 1.40, k = L / 2, f = 1.45 / L, out = [], faces = [];
  V.forEach((p, i) => {
    const ring = [];
    V.forEach((q, j) => {
      if (i !== j && Math.abs(dist(p, q) - 2) < 1e-6) { ring.push(out.length); out.push(['C', ...p.map((v, m) => k * (v + f * (q[m] - v)))]); }
    });
    faces.push(ring);
  });
  return { atoms: out, faces };
}

function nanotube(n, rows, d = 1.42) { // armchair (n,n)
  const R = 3 * n * d / (2 * Math.PI), out = [];
  for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) for (const s of [0, 1]) {
    const phi = (3 * k + s + (r % 2 ? 1.5 : 0)) * d / R;
    out.push(['C', R * Math.cos(phi), R * Math.sin(phi), (r - (rows - 1) / 2) * d * Math.sqrt(3) / 2]);
  }
  return out;
}

function flake(radius, d = 1.42) { // graphene sheet centred on a hexagon
  const a = d * Math.sqrt(3), pts = [];
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) for (const s of [0, 1]) {
    const x = a * (i + j / 2), y = a * j * Math.sqrt(3) / 2 + (s ? d : -d) ;
    if (Math.hypot(x, y) < radius) pts.push(['C', x, y, 0]);
  }
  return pts.filter(p => pts.filter(q => q !== p && dist(p.slice(1), q.slice(1)) < 1.5).length >= 2);
}

export function dist(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }

const C60 = c60();
const T = (th, en) => ({ th, en });

export const GROUPS = [
  { id: 'M', name: T('โลหะ', 'Metals') },
  { id: 'AX', name: T('สารประกอบ AX', 'AX compounds') },
  { id: 'AmXp', name: T('AₘXₚ และ AₘBₙXₚ', 'AₘXₚ and AₘBₙXₚ') },
  { id: 'Si', name: T('ซิลิเกต', 'Silicates') },
  { id: 'C', name: T('คาร์บอน', 'Carbon') },
];

// pairs: neighbour rule per element pair; draw:false = counted as neighbours but no stick is drawn.
// Metals: r = half the nearest-neighbour distance, ion = symbol without a charge.
export const STRUCTURES = [
  {
    id: 'BCC', group: 'M', metal: true, f: 'BCC', name: T('เหล็ก α (เฟอร์ไรต์)', 'α iron (ferrite)'),
    lattice: cubic(2.8665), atoms: [['Fe', 0, 0, 0], ['Fe', .5, .5, .5]],
    pairs: [{ a: 'Fe', b: 'Fe', max: 2.7 }], poly: [], reps: CUBE_REPS, cn: [['Fe', 8]], perCell: 2, apf: 0.68, r: { Fe: 1.2412 },
    touch: T('ตามเส้นทแยงมุมลูกบาศก์', 'Along the body diagonal'),
    text: T('อะตอมชนิดเดียวกันอยู่ที่มุมทั้งแปดและกลางเซลล์ เหล็กบริสุทธิ์มีโครงสร้างนี้ที่อุณหภูมิห้องจนถึง 912 °C แท่งเชื่อมคู่อะตอมที่สัมผัสกัน ไม่ใช่พันธะที่มีทิศทาง',
      'The same kind of atom at the eight corners and at the centre. Pure iron has this structure from room temperature up to 912 °C. The sticks join atoms that touch; they are not directional bonds.'),
    also: 'Cr, Mo, W, Ta', src: 'Wyckoff, Crystal Structures 1, 7 (1963), COD 9008536',
  },
  {
    id: 'FCC', group: 'M', metal: true, f: 'FCC', name: T('เหล็ก γ (ออสเทนไนต์)', 'γ iron (austenite)'),
    lattice: cubic(3.639), atoms: fcc('Fe', [[0, 0, 0]]),
    pairs: [{ a: 'Fe', b: 'Fe', max: 3.0 }], poly: [], reps: CUBE_REPS, cn: [['Fe', 12]], perCell: 4, apf: 0.74, r: { Fe: 1.2866 }, holes: FCC_HOLES,
    touch: T('ตามเส้นทแยงมุมของหน้า', 'Along the face diagonal'),
    text: T('อะตอมอยู่ที่มุมและกลางหน้าทุกหน้า เหล็กบริสุทธิ์เปลี่ยนจาก BCC เป็นโครงสร้างนี้ระหว่าง 912 ถึง 1394 °C ค่าแลตทิซในหน้านี้วัดที่ 923 °C แท่งเชื่อมคู่อะตอมที่สัมผัสกัน ไม่ใช่พันธะที่มีทิศทาง',
      'Atoms at the corners and at the centre of every face. Pure iron changes from BCC to this structure between 912 and 1394 °C; the lattice constant here was measured at 923 °C. The sticks join atoms that touch; they are not directional bonds.'),
    also: 'Al, Cu, Ni, Ag, Au, Pt, Pb', src: 'Basinski et al., Proc. R. Soc. A 229, 459 (1955), COD 9012707',
  },
  {
    id: 'Al', group: 'M', metal: true, f: 'FCC', name: T('อะลูมิเนียม', 'Aluminium'), ion: { Al: 'Al' },
    lattice: cubic(4.04958), atoms: fcc('Al', [[0, 0, 0]]),
    pairs: [{ a: 'Al', b: 'Al', max: 3.3 }], poly: [], reps: CUBE_REPS, cn: [['Al', 12]], perCell: 4, apf: 0.74, r: { Al: 1.4317 }, holes: FCC_HOLES,
    touch: T('ตามเส้นทแยงมุมของหน้า', 'Along the face diagonal'),
    text: T('FCC เช่นเดียวกับเหล็ก γ แต่เซลล์ใหญ่กว่า อะลูมิเนียมเป็น FCC ที่อุณหภูมิห้องและคงเป็น FCC จนหลอมเหลว',
      'FCC like γ iron but with a larger cell. Aluminium is FCC at room temperature and stays FCC until it melts.'),
    also: 'Cu, Ni, Ag, Au, Pt, Pb, Fe-γ', src: 'Wyckoff, Crystal Structures 1, 7 (1963), COD 9008460',
  },
  {
    id: 'HCP', group: 'M', metal: true, f: 'HCP', name: T('แมกนีเซียม', 'Magnesium'), ion: { Mg: 'Mg' },
    lattice: { a: 3.20927, b: 3.20927, c: 5.21033, gamma: 120 }, atoms: [['Mg', 0, 0, 0], ['Mg', 2 / 3, 1 / 3, .5]],
    pairs: [{ a: 'Mg', b: 'Mg', max: 3.6 }], poly: [], reps: ['prism', [1, 1, 1], [3, 3, 2]], cn: [['Mg', 12]], perCell: T('6 (เซลล์หกเหลี่ยม)', '6 (hexagonal cell)'), apf: 0.74, r: { Mg: 1.6 },
    count: '12×⅙ + 2×½ + 3 = 6', touch: T('ในระนาบฐาน และกับชั้นถัดไป', 'In the basal plane and to the next layer'),
    text: T('ชั้นอะตอมเรียงชิดซ้อนสลับกันแบบ ABAB… ตามแกน c แต่ละอะตอมมีเพื่อนบ้าน 6 ตัวในชั้นเดียวกัน 3 ตัวชั้นบน และ 3 ตัวชั้นล่าง แมกนีเซียมมี c/a = 1.624 ใกล้ค่าอุดมคติ 1.633 ระยะสองกลุ่มจึงต่างกันเล็กน้อย เลือก 1×1×1 เพื่อดูเซลล์หน่วยเล็กที่มี 2 อะตอม',
      'Close-packed layers stacked ABAB… along c. Each atom has 6 neighbours in its own layer, 3 above and 3 below. Magnesium has c/a = 1.624, close to the ideal 1.633, so the two groups of distances differ slightly. Choose 1×1×1 for the small unit cell with 2 atoms.'),
    also: 'Ti-α, Zn, Co, Cd', src: 'Wyckoff, Crystal Structures 1, 7 (1963), COD 9008506',
  },
  {
    id: 'NaCl', group: 'AX', f: 'NaCl', name: T('เกลือหิน', 'Rock salt'),
    lattice: cubic(5.6401), atoms: [...fcc('Cl', [[0, 0, 0]]), ...fcc('Na', [[.5, .5, .5]])],
    pairs: [{ a: 'Na', b: 'Cl', max: 3.0 }], poly: ['Na'], reps: CUBE_REPS,
    cn: [['Na', 6], ['Cl', 6]], n: 4, packing: T('FCC', 'FCC'),
    touch: T('ตามขอบเซลล์', 'Along the cube edge'),
    text: T('Cl⁻ เรียงแบบ FCC และ Na⁺ แทรกอยู่กลางเซลล์กับกลางขอบทุกด้าน มองได้ว่าเป็น FCC สองชุดซ้อนเหลื่อมกันครึ่งขอบเซลล์',
      'Cl⁻ forms an FCC array; Na⁺ sits at the cell centre and at the middle of every edge. Two FCC lattices offset by half a cell edge.'),
    also: 'MgO, MnS, LiF, FeO', src: 'Walker et al., Am. Mineral. 89, 204 (2004), COD 9003308',
  },
  {
    id: 'CsCl', group: 'AX', f: 'CsCl', name: T('ซีเซียมคลอไรด์', 'Cesium chloride'),
    lattice: cubic(4.123), atoms: [['Cl', 0, 0, 0], ['Cs', .5, .5, .5]],
    pairs: [{ a: 'Cs', b: 'Cl', max: 3.8 }], poly: ['Cs'], reps: CUBE_REPS,
    cn: [['Cs', 8], ['Cl', 8]], n: 1, packing: T('ลูกบาศก์อย่างง่าย', 'Simple cubic'),
    touch: T('ตามเส้นทแยงมุมลูกบาศก์', 'Along the body diagonal'),
    text: T('Cl⁻ อยู่ที่มุมทั้งแปด Cs⁺ อยู่กลางลูกบาศก์ โครงสร้างนี้ไม่ใช่ BCC เพราะไอออนที่มุมกับที่กลางเซลล์เป็นคนละชนิด',
      'Cl⁻ at the eight corners, Cs⁺ at the centre. This is not BCC: the corner ion and the centre ion are different species.'),
    also: 'CsBr, CsI', src: 'Wyckoff, Crystal Structures 1, 85 (1963), COD 9008789',
  },
  {
    id: 'ZnS', group: 'AX', f: 'ZnS', name: T('ซิงก์เบลนด์', 'Zinc blende'),
    lattice: cubic(5.4093), atoms: [...fcc('S', [[0, 0, 0]]), ...fcc('Zn', [[.25, .25, .25]])],
    pairs: [{ a: 'Zn', b: 'S', max: 2.6 }], poly: ['Zn'], reps: CUBE_REPS,
    cn: [['Zn', 4], ['S', 4]], n: 4, packing: T('FCC', 'FCC'),
    touch: T('¼ ของเส้นทแยงมุมลูกบาศก์', '¼ of the body diagonal'),
    text: T('S²⁻ เรียงแบบ FCC และ Zn²⁺ สี่ตัวอยู่ภายในเซลล์ แต่ละตัวมี S²⁻ ล้อมเป็นเตตระฮีดรอน พันธะเป็นโควาเลนต์สูง ในภาพทรงกลมเต็มขนาดไอออนจึงซ้อนกัน เพราะรัศมีที่ใช้เป็นค่าที่ CN = 6',
      'S²⁻ forms an FCC array with four Zn²⁺ inside the cell, each in a tetrahedron of S²⁻. The bonding is highly covalent, so the full-size spheres overlap: the radii used are CN = 6 values.'),
    also: 'ZnTe, SiC', src: 'Skinner, Am. Mineral. 46, 1399 (1961)',
  },
  {
    id: 'CaF2', group: 'AmXp', f: 'CaF₂', name: T('ฟลูออไรต์', 'Fluorite'),
    lattice: cubic(5.4631), atoms: [...fcc('Ca', [[0, 0, 0]]), ...fcc('F', [[.25, .25, .25], [.75, .75, .75]])],
    pairs: [{ a: 'Ca', b: 'F', max: 2.6 }], poly: ['Ca'], reps: CUBE_REPS,
    cn: [['Ca', 8], ['F', 4]], n: 4, packing: T('ลูกบาศก์อย่างง่าย', 'Simple cubic'),
    touch: T('¼ ของเส้นทแยงมุมลูกบาศก์', '¼ of the body diagonal'),
    text: T('F⁻ แปดตัวในเซลล์ประกอบเป็นลูกบาศก์เล็ก คล้าย CsCl แต่มี Ca²⁺ อยู่กลางลูกบาศก์เล็กเพียงครึ่งเดียว ลองดูแบบรูปทรงหลายหน้าที่ 2×2×2 เซลล์',
      'The eight F⁻ in the cell make a small cube. It resembles CsCl, but only half of the small cubes hold a Ca²⁺. Try the polyhedra view with 2×2×2 cells.'),
    also: 'ZrO₂, UO₂, ThO₂', src: 'Speziale & Duffy, Phys. Chem. Miner. 29, 465 (2002), COD 9007060',
  },
  {
    id: 'K2O', group: 'AmXp', f: 'K₂O', name: T('แอนติฟลูออไรต์', 'Antifluorite'),
    lattice: cubic(6.436), atoms: [...fcc('O', [[0, 0, 0]]), ...fcc('K', [[.25, .25, .25], [.75, .75, .75]])],
    pairs: [{ a: 'K', b: 'O', max: 3.0 }], poly: ['K'], reps: CUBE_REPS,
    cn: [['K', 4], ['O', 8]], n: 4, packing: T('FCC', 'FCC'),
    touch: T('¼ ของเส้นทแยงมุมลูกบาศก์', '¼ of the body diagonal'),
    text: T('ฟลูออไรต์ที่สลับตำแหน่งแคตไอออนกับแอนไอออน O²⁻ อยู่แทนที่ Ca²⁺ และ K⁺ อยู่แทนที่ F⁻',
      'Fluorite with cations and anions swapped: O²⁻ takes the Ca²⁺ positions and K⁺ takes the F⁻ positions.'),
    also: '', src: 'Zintl et al., Z. Elektrochem. 40, 588 (1934), COD 1010878',
  },
  {
    id: 'BaTiO3', group: 'AmXp', f: 'BaTiO₃', name: T('เพอรอฟสไกต์', 'Perovskite'),
    lattice: cubic(4.006), atoms: [['Ba', 0, 0, 0], ['Ti', .5, .5, .5], ['O', .5, .5, 0], ['O', .5, 0, .5], ['O', 0, .5, .5]],
    pairs: [{ a: 'Ti', b: 'O', max: 2.2 }, { a: 'Ba', b: 'O', max: 3.0, draw: false }], poly: ['Ti'], reps: CUBE_REPS,
    cn: [['Ba', 12], ['Ti', 6], ['O', 6]], n: 1, packing: T('FCC (O ร่วมกับ Ba)', 'FCC (O together with Ba)'),
    touch: T('Ti–O ตามครึ่งขอบเซลล์', 'Ti–O along half the cube edge'),
    text: T('Ba²⁺ อยู่ที่มุม Ti⁴⁺ อยู่กลางเซลล์ O²⁻ อยู่กลางหน้า ภาพนี้คือรูปลูกบาศก์ซึ่งเสถียรเหนือ 120 °C ไม่ได้วาดแท่งพันธะ Ba–O เพื่อให้เห็นออกตะฮีดรอน TiO₆ ชัด แตะที่ Ba เพื่อดู O ทั้งหมดรอบตัว',
      'Ba²⁺ at the corners, Ti⁴⁺ at the centre, O²⁻ at the face centres. This is the cubic form, stable above 120 °C. Ba–O sticks are left out so the TiO₆ octahedron stays clear; tap a Ba to see all the O around it.'),
    also: 'SrZrO₃, SrSnO₃', src: 'Buttner & Maslen, Acta Cryst. B 48, 764 (1992), COD 2100862',
  },
  {
    id: 'MgAl2O4', group: 'AmXp', f: 'MgAl₂O₄', name: T('สปิเนล', 'Spinel'),
    lattice: cubic(8.07975), atoms: spinel(0.26264),
    pairs: [{ a: 'Mg', b: 'O', max: 2.2 }, { a: 'Al', b: 'O', max: 2.2 }], poly: ['Mg', 'Al'], reps: [[1, 1, 1], [2, 2, 2]],
    cn: [['Mg', 4], ['Al', 6], ['O', 4]], n: 8, packing: T('FCC', 'FCC'), style: 'poly',
    text: T('O²⁻ เรียงแบบ FCC (เบี้ยวเล็กน้อย) Mg²⁺ อยู่ในช่องเตตระฮีดรัล Al³⁺ อยู่ในช่องออกตะฮีดรัล วาดแบบอุดมคติที่ Mg และ Al ไม่สลับที่กัน ผลึกจริงสลับกันบางส่วน',
      'O²⁻ forms a slightly distorted FCC array, with Mg²⁺ in tetrahedral and Al³⁺ in octahedral sites. Drawn as the ideal case with no Mg–Al exchange; real crystals exchange a fraction of them.'),
    also: 'FeAl₂O₄', src: 'Peterson et al., Am. Mineral. 76, 1455 (1991), COD 9001365',
  },
  {
    id: 'SiO4', group: 'Si', f: 'SiO₄⁴⁻', name: T('เตตระฮีดรอนซิลิเกต', 'Silicate tetrahedron'),
    mol: [['Si', 0, 0, 0], ...T4.map(t => ['O', ...t.map(v => v * 1.61 / Math.sqrt(3))])], box: 2 * 1.61 / Math.sqrt(3),
    pairs: [{ a: 'Si', b: 'O', max: 1.8 }], poly: ['Si'], cn: [['Si', 4]],
    text: T('หน่วยพื้นฐานของซิลิเกตทุกชนิด Si อยู่กลางลูกบาศก์ และ O สี่ตัวอยู่ที่มุมสลับกันของลูกบาศก์ (กรอบเส้น)',
      'The building unit of every silicate. Si sits at the centre of a cube and the four O take alternate corners (the wire frame).'),
    also: '', src: T('รูปทรงอุดมคติ Si–O 0.161 nm', 'Ideal geometry, Si–O 0.161 nm'),
  },
  {
    id: 'SiO2', group: 'Si', f: 'SiO₂', name: T('คริสโตบาไลต์', 'Cristobalite'),
    lattice: cubic(7.166), atoms: [...fcc('Si', [[0, 0, 0], [.25, .25, .25]]), ...fcc('O', T4.map(t => t.map(v => v / 8)))],
    pairs: [{ a: 'Si', b: 'O', max: 1.8 }], poly: ['Si'], reps: [[1, 1, 1], [2, 2, 2]],
    cn: [['Si', 4], ['O', 2]], n: 8,
    text: T('Si เรียงแบบเพชร มี O คั่นกลางทุกพันธะ เตตระฮีดรอน SiO₄ ใช้มุมร่วมกันทุกมุม โครงข่ายจึงโปร่ง ภาพนี้เป็นรูปอุณหภูมิสูงแบบอุดมคติ (Si–O–Si ตรง) ในผลึกจริง O เยื้องออกจากแนวเส้นตรง',
      'Si takes the diamond arrangement with an O in the middle of every link. SiO₄ tetrahedra share all four corners, which leaves an open network. This is the idealized high-temperature form (straight Si–O–Si); in the real crystal the O sit slightly off the line.'),
    also: '', src: T('a จาก Peacor, Z. Kristallogr. 138, 274 (1973), COD 9008230; ตำแหน่ง O แบบอุดมคติ', 'a from Peacor, Z. Kristallogr. 138, 274 (1973), COD 9008230; O positions idealized'),
  },
  {
    id: 'diamond', group: 'C', f: 'C', name: T('เพชร', 'Diamond'),
    lattice: cubic(3.566986), atoms: fcc('C', [[0, 0, 0], [.25, .25, .25]]),
    pairs: [{ a: 'C', b: 'C', max: 1.7 }], poly: [], reps: CUBE_REPS, cn: [['C', 4]], perCell: 8, r: { C: .7723 },
    text: T('ซิงก์เบลนด์ที่ทุกตำแหน่งเป็นคาร์บอน พันธะ sp³ แข็งแรงเท่ากันทั้งสี่ทิศ', 'Zinc blende with carbon on every site. Four equal, strong sp³ bonds per atom.'),
    also: 'Si, Ge, α-Sn', src: 'Hom et al., J. Appl. Cryst. 8, 457 (1975), COD 9011997',
  },
  {
    id: 'graphite', group: 'C', f: 'C', name: T('แกรไฟต์', 'Graphite'),
    lattice: { a: 2.464, b: 2.464, c: 6.711, gamma: 120 },
    atoms: [['C', 0, 0, 0], ['C', 1 / 3, 2 / 3, 0], ['C', 0, 0, .5], ['C', 2 / 3, 1 / 3, .5]],
    pairs: [{ a: 'C', b: 'C', max: 1.7 }], poly: [], reps: [[1, 1, 1], [3, 3, 1], [4, 4, 2]], rep: 1, cn: [['C', 3]], perCell: 4, r: { C: .7113 },
    text: T('คาร์บอนต่อกันเป็นแผ่นหกเหลี่ยมด้วยพันธะ sp² ระหว่างแผ่นมีเพียงแรงแวนเดอร์วาลส์ ใช้เครื่องมือวัดเทียบระยะในแผ่นกับระยะระหว่างแผ่น',
      'Carbon forms hexagonal sheets through sp² bonds, with only van der Waals forces between sheets. Use the measuring tool to compare the distance within a sheet and between sheets.'),
    also: '', src: 'Trucano & Chen, Nature 258, 136 (1975), COD 9011577',
  },
  {
    id: 'graphene', group: 'C', f: 'C', name: T('แกรฟีน', 'Graphene'), mol: flake(10.5),
    pairs: [{ a: 'C', b: 'C', max: 1.7 }], poly: [], cn: [['C', 3]], edge: true, r: { C: .71 }, view: [1, .15, 1.1],
    text: T('แกรไฟต์เพียงชั้นอะตอมเดียว ภาพนี้คือแผ่นเล็ก ๆ ที่ตัดมา แผ่นจริงต่อออกไปในระนาบ', 'One atomic layer of graphite. This is a small cut-out; the real sheet continues in the plane.'),
    also: '', src: T('รูปทรงอุดมคติ C–C 0.142 nm', 'Ideal geometry, C–C 0.142 nm'),
  },
  {
    id: 'C60', group: 'C', f: 'C₆₀', name: T('ฟูลเลอรีน', 'Fullerene'), mol: C60.atoms, faces: C60.faces,
    pairs: [{ a: 'C', b: 'C', max: 1.7 }], poly: [], cn: [['C', 3]], r: { C: .71 },
    text: T('โมเลกุลกลวงที่ประกอบด้วยห้าเหลี่ยมและหกเหลี่ยม เลือกแบบรูปทรงหลายหน้าเพื่อระบายสีห้าเหลี่ยม', 'A hollow molecule built from pentagons and hexagons. Choose the polyhedra view to colour the pentagons.'),
    also: '', src: T('รูปทรงอุดมคติ C–C 0.140 และ 0.145 nm', 'Ideal geometry, C–C 0.140 and 0.145 nm'),
  },
  {
    id: 'CNT', group: 'C', f: 'C', name: T('ท่อนาโนคาร์บอน', 'Carbon nanotube'), mol: nanotube(6, 17),
    pairs: [{ a: 'C', b: 'C', max: 1.7 }], poly: [], cn: [['C', 3]], edge: true, r: { C: .71 }, view: [1, .3, .75],
    text: T('แผ่นแกรฟีนม้วนเป็นท่อผนังเดียว ภาพนี้คือท่อแบบ armchair (6,6) ที่ตัดปลายทั้งสองข้าง', 'A graphene sheet rolled into a single-wall tube. This is an armchair (6,6) tube with both ends cut.'),
    also: '', src: T('รูปทรงอุดมคติ C–C 0.142 nm', 'Ideal geometry, C–C 0.142 nm'),
  },
];

export function latticeVectors(L) {
  if (L.vec) return L.vec;
  const g = L.gamma * Math.PI / 180;
  return [[L.a, 0, 0], [L.b * Math.cos(g), L.b * Math.sin(g), 0], [0, 0, L.c]];
}
export function toCart(vec, f) { return [0, 1, 2].map(i => f[0] * vec[0][i] + f[1] * vec[1][i] + f[2] * vec[2][i]); }

// Faces of the drawn block as inward unit normals n and offsets d (inside: n.p + d >= 0).
// rep is [i, j, k] cells, or 'prism' for the hexagonal cell of HCP metals.
export function cellPlanes(s, rep) {
  const vec = latticeVectors(s.lattice), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], out = [];
  if (rep === 'prism') {
    const h = s.lattice.a * Math.sqrt(3) / 2;
    for (let i = 0; i < 6; i++) { const g = (i * 60 + 30) * Math.PI / 180; out.push({ n: [-Math.cos(g), -Math.sin(g), 0], d: h }); }
    return [...out, { n: [0, 0, 1], d: 0 }, { n: [0, 0, -1], d: s.lattice.c }];
  }
  vec.forEach((v, i) => {
    const p = vec[(i + 1) % 3], q = vec[(i + 2) % 3];
    let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const len = Math.hypot(...n) * Math.sign(dot(n, v)); n = n.map(x => x / len);
    out.push({ n, d: 0 }, { n: n.map(x => -x), d: dot(n, v) * rep[i] });
  });
  return out;
}

// Atoms shown for a block of cells, including those on the far faces (as in textbook unit cells).
// With `rOf`, atoms centred outside are added when their sphere reaches into the block (for the cut view).
export function buildAtoms(s, rep = [1, 1, 1], rOf) {
  if (s.mol) return s.mol.map(([el, ...p], b) => ({ el, p, b, k: String(b) }));
  const vec = latticeVectors(s.lattice), faces = cellPlanes(s, rep), out = [];
  const lo = rep === 'prism' ? [-2, -2, 0] : [0, 0, 0], hi = rep === 'prism' ? [2, 2, 1] : rep;
  const range = m => { const r = []; for (let i = lo[m] - 1; i <= hi[m] + 1; i++) r.push(i); return r; };
  // b = index in the cell, t = which cell, k = a name that is the same however the position was reached
  s.atoms.forEach(([el, ...f], b) => { for (const i of range(0)) for (const j of range(1)) for (const k of range(2)) {
    const g = [f[0] + i, f[1] + j, f[2] + k], p = toCart(vec, g);
    const depth = Math.min(...faces.map(q => q.n[0] * p[0] + q.n[1] * p[1] + q.n[2] * p[2] + q.d));
    if (depth > (rOf ? .02 - rOf(el) : -(s.tol ?? 1e-3))) out.push({ el, f: g, p, b, t: [i, j, k], k: `${b}:${i},${j},${k}` });
  } });
  return out;
}

export function pairRule(s, a, b) { return s.pairs.find(r => r.on !== false && ((r.a === a && r.b === b) || (r.a === b && r.b === a))); }

// Neighbour table: for each atom of the cell, everything closer than its pair's limit in the infinite crystal
// (or in the molecule). Built once per structure with a grid search, so large cells stay quick.
const tables = new WeakMap();
export function resetNeighbours(s) { tables.delete(s); }
function table(s) {
  if (tables.has(s)) return tables.get(s);
  const cut = Math.max(0, ...s.pairs.filter(r => r.on !== false).map(r => r.max)), images = [], base = [];
  if (s.mol) s.mol.forEach(([el, ...p], b) => { base.push({ el, p, b }); images.push({ el, p, b }); });
  else if (cut) {
    const vec = latticeVectors(s.lattice), h = cellPlanes(s, [1, 1, 1]).filter((q, i) => i % 2).map(q => q.d), m = h.map(x => cut / x + 1e-6);
    s.atoms.forEach(([el, ...f], b) => {
      base.push({ el, p: toCart(vec, f), b });
      const lo = f.map((v, i) => Math.ceil(-m[i] - v)), hi = f.map((v, i) => Math.floor(1 + m[i] - v));
      for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) images.push({ el, p: toCart(vec, [f[0] + i, f[1] + j, f[2] + k]), b, t: [i, j, k] });
    });
  }
  const out = (s.mol || s.atoms).map(() => []);
  if (cut) {
    const grid = new Map(), bin = p => p.map(v => Math.floor(v / cut));
    for (const q of images) { const k = bin(q.p).join(); (grid.get(k) || grid.set(k, []).get(k)).push(q); }
    for (const a of base) {
      const [x, y, z] = bin(a.p);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) for (const q of grid.get([x + i, y + j, z + k].join()) || []) {
        const r = pairRule(s, a.el, q.el); if (!r) continue;
        const d = dist(a.p, q.p); if (d > .1 && d < r.max) out[a.b].push({ el: q.el, b: q.b, t: q.t, v: q.p.map((c, n) => c - a.p[n]), d, draw: r.draw !== false });
      }
    }
  }
  tables.set(s, out); return out;
}
export function neighbours(s, atom) {
  return table(s)[atom.b].map(n => {
    const o = { el: n.el, b: n.b, d: n.d, draw: n.draw, p: n.v.map((c, i) => c + atom.p[i]) };
    if (s.mol) o.k = String(n.b); else { o.t = n.t.map((c, i) => c + atom.t[i]); o.k = `${n.b}:${o.t}`; }
    return o;
  });
}

// How the atoms of one cell are shared: corner 1/8, edge 1/4, face 1/2, inside 1.
export function countCell(s) {
  const w = [1, .5, .25, .125], res = {};
  for (const at of buildAtoms(s, [1, 1, 1])) {
    const on = at.f.filter(v => Math.abs(v - Math.round(v)) < 1e-4).length;
    const r = res[at.el] ??= { n: [0, 0, 0, 0], total: 0 };
    r.n[on]++; r.total += w[on];
  }
  return res;
}

// Holes of one kind ('oct' or 'tet') in a block of cells, each with the atoms around it. on = 0 inside, 1 face, 2 edge, 3 corner.
export function buildHoles(s, kind, rep = [1, 1, 1]) {
  const vec = latticeVectors(s.lattice), near = buildAtoms(s, rep.map(n => n + 2)).map(a => {
    const t = a.t.map(v => v - 1), f = a.f.map(v => v - 1); return { el: a.el, b: a.b, t, f, p: toCart(vec, f), k: `${a.b}:${t}` };
  });
  const out = [];
  s.holes[kind].at.forEach(at => { for (let i = 0; i <= rep[0]; i++) for (let j = 0; j <= rep[1]; j++) for (let k = 0; k <= rep[2]; k++) {
    const f = [at[0] + i, at[1] + j, at[2] + k]; if (f.some((v, m) => v > rep[m] + 1e-6)) continue;
    const p = toCart(vec, f), all = near.map(a => ({ ...a, d: dist(a.p, p) })), d = Math.min(...all.map(a => a.d));
    out.push({ kind, f, p, d, on: f.filter(v => Math.abs(v - Math.round(v)) < 1e-4).length, around: all.filter(a => a.d < d + .05) });
  } });
  return out;
}
export function countHoles(s, kind) { // same sharing rule as countCell
  const n = [0, 0, 0, 0]; buildHoles(s, kind).forEach(h => n[h.on]++);
  return { n, total: n[0] + n[1] / 2 + n[2] / 4 + n[3] / 8 };
}

// Convex hull of a few points as planar faces (index lists in order around each face).
export function hullFaces(P) {
  const faces = [], seen = new Set(), n = P.length;
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let N = cross(sub(P[j], P[i]), sub(P[k], P[i])); const len = Math.hypot(...N); if (len < 1e-6) continue;
    N = N.map(v => v / len);
    const h = P.map(q => dot(N, sub(q, P[i])));
    if (h.some(v => v > .05) && h.some(v => v < -.05)) continue;
    if (h.every(v => Math.abs(v) <= .05)) continue;
    const on = h.map((v, m) => Math.abs(v) <= .05 ? m : -1).filter(m => m >= 0), key = on.join();
    if (seen.has(key)) continue; seen.add(key);
    const c = [0, 1, 2].map(m => on.reduce((t, q) => t + P[q][m], 0) / on.length);
    const u = sub(P[on[0]], c), ul = Math.hypot(...u), U = u.map(v => v / ul), W = cross(N, U);
    faces.push(on.map(q => [Math.atan2(dot(sub(P[q], c), W), dot(sub(P[q], c), U)), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
  }
  return faces;
}
