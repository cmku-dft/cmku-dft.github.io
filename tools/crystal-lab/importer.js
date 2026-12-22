// Reads crystal files in the browser: CIF, POSCAR/CONTCAR (VASP) and XYZ. Nothing leaves the visitor's computer.
import { PERIODIC, isMetal } from './elements.js';
import { ELEMENTS, buildAtoms, neighbours, resetNeighbours, toCart } from './structures.js';

const MAX_ATOMS = 4000;
class FileError extends Error { constructor(code, detail = '') { super(code); this.code = code; this.detail = detail; } }

const wrap = v => { const m = v - Math.floor(v); return m > 1 - 1e-4 ? 0 : m; };
const num = v => { const x = parseFloat(String(v).replace(/\(.*$/, '')); return Number.isFinite(x) ? x : NaN; };
function symbol(raw) { // 'Fe3+', 'FE1', 'O1W', 'Zn_sv', 'D' to an element symbol
  const m = String(raw || '').match(/[A-Za-z]{1,2}/); if (!m) return null;
  const two = m[0][0].toUpperCase() + (m[0][1] || '').toLowerCase(), one = two[0];
  const el = PERIODIC[two] ? two : one; return el === 'D' ? 'H' : PERIODIC[el] ? el : null;
}
function fromAngles(a, b, c, al, be, ga) {
  const r = Math.PI / 180, ca = Math.cos(al * r), cb = Math.cos(be * r), cg = Math.cos(ga * r), sg = Math.sin(ga * r), x = cb, y = (ca - cb * cg) / sg;
  return [[a, 0, 0], [b * cg, b * sg, 0], [c * x, c * y, c * Math.sqrt(Math.max(1e-9, 1 - x * x - y * y))]].map(v => v.map(q => (Math.abs(q) < 1e-9 ? 0 : q)));
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function inverse(vec) { const [a, b, c] = vec, V = dot(a, cross(b, c)); if (!(Math.abs(V) > 1e-3)) throw new FileError('noCell'); return [cross(b, c), cross(c, a), cross(a, b)].map(r => r.map(x => x / V)); }
const toFrac = (inv, p) => inv.map(r => dot(r, p));
function upright(vec) { // turn the cell so a lies along x and b in the xy plane; distances do not change
  const ex = vec[0].map(v => v / len(vec[0])), n = cross(vec[0], vec[1]), ez = n.map(v => v / len(n)), ey = cross(ez, ex);
  return vec.map(v => [ex, ey, ez].map(e => { const x = dot(v, e); return Math.abs(x) < 1e-9 ? 0 : x; }));
}

// ---------- CIF ----------
function tokens(text) {
  const out = [], lines = text.split(/\r\n|\r|\n/);
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l[0] === ';') { const buf = [l.slice(1)]; while (++i < lines.length && lines[i][0] !== ';') buf.push(lines[i]); out.push({ v: buf.join('\n').trim(), q: true }); continue; }
    const re = /\s*(?:'((?:[^']|'(?=\S))*)'(?=\s|$)|"((?:[^"]|"(?=\S))*)"(?=\s|$)|(#.*$)|(\S+))/y; let m;
    while (re.lastIndex < l.length && (m = re.exec(l))) { if (m[3] !== undefined) break; out.push(m[4] !== undefined ? { v: m[4] } : { v: m[1] ?? m[2], q: true }); }
  }
  return out;
}
function blocks(text) {
  const T = tokens(text), out = []; let cur = null;
  const key = t => !t.q && /^(_|loop_$|data_|save_|global_$|stop_$)/i.test(t.v);
  for (let i = 0; i < T.length;) {
    const t = T[i];
    if (!t.q && /^data_/i.test(t.v)) { out.push(cur = { tags: {}, loops: [] }); i++; } else if (!cur) { i++; } else if (!t.q && /^loop_$/i.test(t.v)) {
      const head = [], rows = []; i++;
      while (i < T.length && !T[i].q && T[i].v[0] === '_') head.push(T[i++].v.toLowerCase());
      const vals = []; while (i < T.length && !key(T[i])) vals.push(T[i++].v);
      if (head.length) for (let k = 0; k + head.length <= vals.length; k += head.length) rows.push(vals.slice(k, k + head.length));
      cur.loops.push({ head, rows });
    } else if (!t.q && t.v[0] === '_') { if (i + 1 < T.length && !key(T[i + 1])) { cur.tags[t.v.toLowerCase()] = T[i + 1].v; i += 2; } else i++; } else i++;
  }
  return out;
}
export function parseOp(text) { // 'x-y, x, 1/2+z' to rows [cx, cy, cz, shift]
  const rows = text.toLowerCase().replace(/\s+/g, '').split(',');
  if (rows.length !== 3) return null;
  return rows.map(r => {
    const o = [0, 0, 0, 0];
    for (const m of r.matchAll(/([+-]?)(\d*\.?\d+(?:\/\d+)?)?\*?([xyz])?/g)) {
      if (!m[2] && !m[3]) continue;
      const [p, q] = (m[2] || '1').split('/'), v = (m[1] === '-' ? -1 : 1) * p / (q || 1);
      if (m[3]) o['xyz'.indexOf(m[3])] += v; else o[3] += v;
    }
    return o;
  });
}
function parseCIF(text) {
  const notes = [], all = blocks(text), good = all.filter(b => b.loops.some(l => l.head.some(h => /^_atom_site[_.](fract|cartn)_x$/.test(h))));
  if (!good.length) throw new FileError('noAtoms');
  if (good.length > 1) notes.push('block');
  const B = good[0], tag = (...k) => { for (const x of k) if (B.tags[x] !== undefined && !/^[?.]$/.test(B.tags[x])) return B.tags[x]; };
  const cell = ['length_a', 'length_b', 'length_c', 'angle_alpha', 'angle_beta', 'angle_gamma'].map((k, i) => num(tag('_cell_' + k, '_cell.' + k) ?? (i > 2 ? 90 : NaN)));
  if (cell.some(v => !(v > 0))) throw new FileError('noCell');
  const vec = fromAngles(...cell), inv = inverse(vec);

  const symLoop = B.loops.find(l => l.head.some(h => /(symmetry_equiv_pos_as_xyz|symop_operation_xyz|symmetry_equiv\.pos_as_xyz)$/.test(h)));
  let ops = [];
  if (symLoop) { const c = symLoop.head.findIndex(h => /_xyz$/.test(h)); ops = symLoop.rows.map(r => parseOp(r[c])).filter(Boolean); } else { const one = tag('_symmetry_equiv_pos_as_xyz', '_space_group_symop_operation_xyz'); if (one) ops = [parseOp(one)].filter(Boolean); }
  const sg = tag('_space_group_name_h-m_alt', '_symmetry_space_group_name_h-m', '_space_group.name_h-m_alt', '_symmetry.space_group_name_h-m');
  const sgNo = tag('_space_group_it_number', '_symmetry_int_tables_number');
  if (!ops.length) { ops = [parseOp('x,y,z')]; if ((sg && !/^P\s*1$/i.test(sg.trim())) || (sgNo && +sgNo !== 1)) notes.push('noSym'); }

  const L = B.loops.find(l => l.head.some(h => /^_atom_site[_.](fract|cartn)_x$/.test(h))), col = n => L.head.findIndex(h => h.replace('_atom_site.', '_atom_site_') === '_atom_site_' + n);
  const fx = ['fract_x', 'fract_y', 'fract_z'].map(col), cx = ['cartn_x', 'cartn_y', 'cartn_z'].map(col), ty = col('type_symbol'), la = col('label'), oc = col('occupancy'), cf = col('calc_flag');
  const atoms = [];
  for (const r of L.rows) {
    if (cf >= 0 && r[cf] === 'dum') continue;
    const pos = fx[0] >= 0 ? fx.map(c => num(r[c])) : toFrac(inv, cx.map(c => num(r[c]))); if (pos.some(Number.isNaN)) continue;
    const el = (ty >= 0 && symbol(r[ty])) || (la >= 0 && symbol(r[la])); if (!el) throw new FileError('element', r[ty >= 0 ? ty : la]);
    const occ = oc >= 0 && !Number.isNaN(num(r[oc])) ? num(r[oc]) : 1, orbit = [];
    for (const o of ops) {
      const f = o.map(q => wrap(q[0] * pos[0] + q[1] * pos[1] + q[2] * pos[2] + q[3]));
      if (!orbit.some(g => near(vec, f, g))) orbit.push(f);
    }
    for (const f of orbit) atoms.push({ el, f, occ });
    if (atoms.length > MAX_ATOMS) throw new FileError('tooBig', MAX_ATOMS);
  }
  if (!atoms.length) throw new FileError('noAtoms');
  // sites shared by several species: keep the most common one
  let list = atoms;
  if (atoms.some(a => a.occ < .999)) {
    const part = atoms.filter(a => a.occ < .999).sort((p, q) => q.occ - p.occ), drop = new Set();
    part.forEach((a, i) => { if (!drop.has(a)) for (let j = i + 1; j < part.length; j++) if (!drop.has(part[j]) && near(vec, a.f, part[j].f)) drop.add(part[j]); });
    list = atoms.filter(a => !drop.has(a)); if (drop.size) notes.push('mixed'); if (list.some(a => a.occ < .999) && !drop.size) notes.push('partial');
  }
  const sum = notes.some(n => n === 'mixed' || n === 'partial') && tag('_chemical_formula_sum');
  return { vec, sum, atoms: list.map(a => [a.el, ...a.f]), sg: sg && sg.replace(/\s+/g, ' ').replace(/ (?=[^:])/g, ''), notes };
}
function near(vec, f, g) { const d = f.map((v, i) => { const x = v - g[i]; return x - Math.round(x); }); return len(toCart(vec, d)) < .1; }

// ---------- POSCAR / CONTCAR ----------
function parsePOSCAR(text) {
  const L = text.split(/\r\n|\r|\n/), nums = l => (l || '').trim().split(/\s+/).map(Number), title = L[0] || '';
  const sc = nums(L[1]); if (!sc.length || sc.some(Number.isNaN) || !(sc.length === 1 || sc.length === 3)) throw new FileError('unknown');
  let vec = [2, 3, 4].map(i => nums(L[i]).slice(0, 3)); if (vec.some(v => v.length < 3 || v.some(Number.isNaN))) throw new FileError('unknown');
  const vol = Math.abs(dot(vec[0], cross(vec[1], vec[2]))), k = sc.length === 3 ? sc : Array(3).fill(sc[0] < 0 ? Math.cbrt(-sc[0] / vol) : sc[0]);
  vec = vec.map(v => v.map((x, i) => x * k[i])); const inv = inverse(vec);
  let i = 5, names = (L[5] || '').trim().split(/\s+/);
  if (/^\d+$/.test(names[0])) { names = title.trim().split(/\s+/); } else i = 6;
  const counts = (L[i] || '').trim().split(/\s+/).filter(x => /^\d+$/.test(x)).map(Number); i++;
  if (!counts.length) throw new FileError('unknown');
  const els = names.map(n => (/^[A-Z][a-z]?(?![a-z])/.test(n) ? symbol(n.match(/^[A-Z][a-z]?/)[0]) : null));
  if (els.length < counts.length || counts.some((c, n) => !els[n])) throw new FileError('species');
  if (/^\s*s/i.test(L[i])) i++;
  const cart = /^\s*[ck]/i.test(L[i]); i++;
  if (counts.reduce((a, b) => a + b) > MAX_ATOMS) throw new FileError('tooBig', MAX_ATOMS);
  const atoms = [];
  counts.forEach((c, n) => { for (let q = 0; q < c; q++, i++) { const p = nums(L[i]).slice(0, 3); if (p.length < 3 || p.some(Number.isNaN)) throw new FileError('short'); atoms.push([els[n], ...(cart ? toFrac(inv, p.map((x, m) => x * k[m])) : p).map(wrap)]); } });
  return { vec: upright(vec), atoms, notes: [] };
}

// ---------- XYZ ----------
function parseXYZ(text) {
  const L = text.split(/\r\n|\r|\n/), n = /^\s*\d+\s*$/.test(L[0]) ? +L[0] : 0; if (!n) throw new FileError('unknown');
  if (n > MAX_ATOMS) throw new FileError('tooBig', MAX_ATOMS);
  const note = L[1] || '', lat = note.match(/Lattice\s*=\s*["{']([^"}']+)["}']/i), prop = note.match(/Properties\s*=\s*"?([^\s"]+)/i);
  let cs = 0, cp = 1;
  if (prop) { const q = prop[1].split(':'); let c = 0; for (let i = 0; i + 2 < q.length; i += 3) { if (q[i] === 'species') cs = c; if (q[i] === 'pos') cp = c; c += +q[i + 2]; } }
  const pts = [];
  for (let i = 2; i < 2 + n; i++) {
    const w = (L[i] || '').trim().split(/\s+/), p = w.slice(cp, cp + 3).map(Number); if (p.length < 3 || p.some(Number.isNaN)) throw new FileError('short');
    const el = /^\d+$/.test(w[cs]) ? Object.keys(PERIODIC)[w[cs] - 1] : symbol(w[cs]); if (!el) throw new FileError('element', w[cs]); pts.push([el, ...p]);
  }
  const notes = L.slice(2 + n).some(l => /^\s*\d+\s*$/.test(l)) ? ['frame'] : [];
  if (!lat) return { mol: pts, notes };
  const v = lat[1].trim().split(/\s+/).map(Number), vec = [v.slice(0, 3), v.slice(3, 6), v.slice(6, 9)], inv = inverse(vec);
  return { vec: upright(vec), atoms: pts.map(([el, ...p]) => [el, ...toFrac(inv, p).map(wrap)]), notes };
}

// ---------- from parsed file to a structure the viewer can draw ----------
const SUB = '₀₁₂₃₄₅₆₇₈₉';
function formula(list) {
  const n = {}; list.forEach(a => { n[a[0]] = (n[a[0]] || 0) + 1; });
  const g = Object.values(n).reduce(function f(a, b) { return b ? f(b, a % b) : a; }), els = Object.keys(n);
  const rank = e => (isMetal(e) ? 0 : ['O', 'F', 'Cl', 'Br', 'I', 'S', 'Se', 'N'].includes(e) ? 2 : 1), organic = n.C && n.H;
  els.sort((a, b) => (organic ? (b === 'C') - (a === 'C') || (b === 'H') - (a === 'H') || a.localeCompare(b) : rank(a) - rank(b) || (isMetal(a) ? n[a] - n[b] : 0)));
  return { text: els.map(e => e + (n[e] / g > 1 ? String(n[e] / g).replace(/\d/g, d => SUB[d]) : '')).join(''), count: n, els };
}
function guessPairs(s, els) {
  const M = els.some(isMetal), X = els.some(e => !isMetal(e)), R = e => PERIODIC[e].r, out = [];
  els.forEach((a, i) => els.slice(i).forEach(b => out.push({ a, b, max: Math.max(3.6, 1.35 * (R(a) + R(b))) })));
  s.pairs = out; resetNeighbours(s);
  const near0 = {}; for (const at of s.mol ? buildAtoms(s) : s.atoms.map(([el, ...f], b) => ({ el, b, t: [0, 0, 0], p: [0, 0, 0] }))) for (const n of neighbours(s, at)) { const k = [at.el, n.el].sort().join(); near0[k] = Math.min(near0[k] ?? 99, n.d); }
  s.pairs = out.map(p => {
    const d0 = near0[[p.a, p.b].sort().join()]; if (!d0) return null;
    const mm = isMetal(p.a) && isMetal(p.b), xx = !isMetal(p.a) && !isMetal(p.b), sum = R(p.a) + R(p.b);
    const lim = sum * (mm ? 1.35 : xx ? (p.a === 'H' && p.b === 'H' ? 1.3 : 1.15) : 1.2), max = Math.min(lim, d0 * (mm ? 1.12 : 1.25));
    const on = d0 < lim && d0 > .7 * sum && !(mm && X && M); // much too close = alternative positions of one atom
    return { a: p.a, b: p.b, d0, on, max: Math.ceil((on ? max : d0 * 1.05) * 100) / 100 };
  }).filter(Boolean);
  // sulfate, phosphate, carbonate and similar: the metal bonds to the O, not to the central atom
  const oxo = e => s.pairs.some(p => p.on && ((p.a === e && 'O F'.includes(p.b)) || (p.b === e && 'O F'.includes(p.a))));
  for (const p of s.pairs) { const x = isMetal(p.a) ? p.b : p.a; if (isMetal(p.a) !== isMetal(p.b) && ['B', 'C', 'Si', 'P', 'S', 'Se', 'As', 'Ge', 'Sb', 'Te'].includes(x) && oxo(x)) p.on = false; }
  s.pairs.sort((p, q) => q.on - p.on); // drawn bonds first; the order then stays put
  resetNeighbours(s);
}
export function coordination(s) { // [element, 'lowest–highest CN'] over the atoms of the cell
  const seen = {}, list = s.mol || s.atoms;
  list.forEach(([el], b) => { const n = neighbours(s, { b, p: [0, 0, 0], t: [0, 0, 0] }).length, r = seen[el] ??= [n, n]; r[0] = Math.min(r[0], n); r[1] = Math.max(r[1], n); });
  return s.els.map(e => [e, seen[e][0] === seen[e][1] ? seen[e][0] : `${seen[e][0]}–${seen[e][1]}`]);
}
export function readStructure(name, text) {
  const ext = (name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase(); let raw;
  if (ext === 'cif' || /^\s*data_/im.test(text) && /_atom_site|_cell_length/i.test(text)) raw = parseCIF(text);
  else if (ext === 'xyz' || ext === 'extxyz') raw = parseXYZ(text);
  else { try { raw = parsePOSCAR(text); } catch (e) { if (e.code !== 'unknown') throw e; raw = parseXYZ(text); } }
  const list = raw.mol || raw.atoms, F = formula(list), s = { id: name.replace(/\.(cif|vasp|poscar|xyz|extxyz)$/i, ''), group: 'mine', mine: true, f: raw.sum ? raw.sum.replace(/\s+/g, '').replace(/\d/g, d => SUB[d]).replace(/(?<=[A-Za-z])₁(?![₀-₉.])/g, '') : F.text, name: name, count0: F.count, els: F.els, notes: raw.notes, sg: raw.sg, tol: .02, ion: {}, r: {} };
  for (const e of F.els) { ELEMENTS[e] ??= { ion: e, r: PERIODIC[e].r, color: PERIODIC[e].color }; s.ion[e] = e; s.r[e] = PERIODIC[e].r; }
  if (raw.mol) s.mol = raw.mol; else {
    s.atoms = raw.atoms; const v = raw.vec, ang = (p, q) => Math.acos(Math.max(-1, Math.min(1, dot(p, q) / len(p) / len(q)))) * 180 / Math.PI;
    s.lattice = { vec: v, a: len(v[0]), b: len(v[1]), c: len(v[2]), alpha: ang(v[1], v[2]), beta: ang(v[0], v[2]), gamma: ang(v[0], v[1]) };
    s.reps = [[1, 1, 1], [2, 2, 2], [3, 3, 3]].filter(r => r[0] === 1 || list.length * r[0] ** 3 <= 3000);
  }
  guessPairs(s, F.els);
  if (F.els.length === 1 && isMetal(F.els[0]) && s.pairs[0]) { s.r[F.els[0]] = s.pairs[0].d0 / 2; s.metal = true; }
  const O = F.els.some(e => ['O', 'F', 'N', 'Cl'].includes(e));
  s.poly = F.els.filter(e => (isMetal(e) ? F.els.some(x => !isMetal(x)) : O && ['B', 'Si', 'P', 'Ge', 'As', 'S', 'Se', 'Sb', 'Te'].includes(e)));
  s.cn = coordination(s);
  const top = e => +String(s.cn.find(c => c[0] === e)[1]).split('–').at(-1);
  s.poly = s.poly.filter(e => top(e) > 3);
  if (!s.poly.length && s.pairs.some(p => p.on && isMetal(p.a) !== isMetal(p.b))) s.poly = F.els.filter(e => !isMetal(e) && top(e) > 3); // carbides, nitrides: atoms in holes of the metal
  return s;
}
