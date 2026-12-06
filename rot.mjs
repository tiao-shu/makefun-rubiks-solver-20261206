// Whole-cube rotations of the 54 facelets, derived from cube.mjs's own corner/edge facelet tables.
// A "rotated view" of a cube is built by permuting its facelets by a rotation of the cube in space and
// then renaming the colours so the permuted centres sit back on their standard faces: the result is the
// same physical cube described in a turned frame, so a two-phase search (whose subgroup is tied to the
// U/D axis) sees a genuinely different problem, and a solution found there maps back by renaming the
// move faces with the inverse frame change.

const FACES = 'URFDLB';
const f = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELET = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EDGE_FACELET = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
const CORNER_POS = [[1, 1, 1], [-1, 1, 1], [-1, 1, -1], [1, 1, -1], [1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]];
const EDGE_POS = [[1, 1, 0], [0, 1, 1], [-1, 1, 0], [0, 1, -1], [1, -1, 0], [0, -1, 1], [-1, -1, 0], [0, -1, -1], [1, 0, 1], [-1, 0, 1], [-1, 0, -1], [1, 0, -1]];

export const FACE_NORMALS = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
const normalOfLetter = (ch) => FACE_NORMALS[FACES.indexOf(ch)];

function faceletCoords() {
  const out = new Array(54);
  for (let i = 0; i < 6; i++) out[9 * i + 4] = { pos: FACE_NORMALS[i], normal: FACE_NORMALS[i] };
  for (let i = 0; i < 8; i++) for (let n = 0; n < 3; n++)
    out[CORNER_FACELET[i][n]] = { pos: CORNER_POS[i], normal: normalOfLetter(CORNER_COLOR[i][n]) };
  for (let i = 0; i < 12; i++) for (let n = 0; n < 2; n++)
    out[EDGE_FACELET[i][n]] = { pos: EDGE_POS[i], normal: normalOfLetter(EDGE_COLOR[i][n]) };
  return out;
}

const keyOf = (p, n) => p.join(',') + '|' + n.join(',');

/** The 24 rotations, each {perm, apply}: perm maps a rotated facelet string's positions to source ones. */
export function rotationPerms() {
  const coords = faceletCoords();
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const parity = (p) => {
    let inv = 0;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (p[i] > p[j]) inv++;
    return inv % 2 === 0 ? 1 : -1;
  };
  const mats = [];
  for (const p of perms) for (let s = 0; s < 8; s++) {
    const signs = [(s & 1) ? -1 : 1, (s & 2) ? -1 : 1, (s & 4) ? -1 : 1];
    if (parity(p) * signs[0] * signs[1] * signs[2] !== 1) continue;
    const apply = (v) => [signs[0] * v[p[0]], signs[1] * v[p[1]], signs[2] * v[p[2]]];
    const rotMap = new Map();
    coords.forEach((c, j) => rotMap.set(keyOf(apply(c.pos), apply(c.normal)), j));
    const perm = new Array(54);
    for (let i = 0; i < 54; i++) perm[i] = rotMap.get(keyOf(coords[i].pos, coords[i].normal));
    mats.push({ perm, apply });
  }
  return mats;
}

/** The facelet string of `s` seen in the rotated frame (colours renamed so centres are standard again). */
export function rotateFacelets(s, perm) {
  const rs = perm.map((src) => s[src]).join('');
  const rename = {};
  for (let i = 0; i < 6; i++) rename[rs[9 * i + 4]] = FACES[i];
  return rs.split('').map((ch) => rename[ch]).join('');
}

/** Maps move numbers made in the rotated frame back to move numbers of the original frame. */
export function mapMovesBack(moves, rot) {
  return moves.map((m) => {
    const face2 = (m / 3) | 0;
    const power = m % 3;
    const target = FACE_NORMALS[face2];
    let face = -1;
    for (let cand = 0; cand < 6; cand++) {
      const a = rot.apply(FACE_NORMALS[cand]);
      if (a[0] === target[0] && a[1] === target[1] && a[2] === target[2]) { face = cand; break; }
    }
    return face * 3 + power;
  });
}
