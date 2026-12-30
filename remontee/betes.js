/* ═════════════ CE QUI REVIENT AVEC LA MER ═════════════ des poissons, des méduses, une baleine. En pixels de la carte. */
import { TAU, borne, entre, halo, hasard, lumiere, melange, poly, rond } from '../film/dessin.js';

const large = (r, m) => [r.cx - m, r.cx + r.vw + m, r.cy - m, r.cy + r.vh + m];
/* un banc de poissons : il va, il tourne, il vient voir la lumière. Chacun suit le banc, à sa façon. */
const BANCS = [
  { x: 5250, y: 1940, n: 26, c: '#f2c078', q: '#d98f5c', p: 0.5, R: 190 },
  { x: 5110, y: 1650, n: 34, c: '#a9dcd4', q: '#6fb0b8', p: 2.2, R: 230 },
  { x: 5430, y: 1290, n: 26, c: '#f0a08c', q: '#c96a78', p: 4.1, R: 180 },
  { x: 5690, y: 950, n: 30, c: '#d8e8c0', q: '#93b89a', p: 5.6, R: 200 },
];
function poissons(r, s, t) {
  const [x0, x1, y0, y1] = large(r, 60);
  for (const [b, B] of BANCS.entries()) {
    /* quand la mer baisse, ils descendent avec elle */
    const Y = Math.max(B.y, s.y + 110);
    if (Y < y0 - 260 || Y > y1 + 260) continue;
    const ou = q => {
      const a = q * 0.42 + B.p;
      return [B.x + B.R * Math.cos(a) + 60 * Math.sin(a * 2.3), Y + 70 * Math.sin(a * 1.7) + 26 * Math.sin(a * 3.1)];
    };
    for (let i = 0; i < B.n; i++) {
      const w = t - 0.05 - 1.1 * hasard(i, b + 3) + 0.25 * Math.sin(t * 0.9 + i),
        [u, v] = ou(w),
        [u1, v1] = ou(w + 0.06),
        e = 16 + 40 * hasard(i, b + 7),
        o = hasard(i, b + 11) * TAU,
        x = u + Math.cos(o + t * 0.5) * e,
        y = v + Math.sin(o + t * 0.6) * e * 0.62;
      if (x < x0 || x > x1 || y < y0 || y > y1 || y < s.y + 10) continue;
      const cap = Math.atan2(v1 - v, u1 - u) + 0.2 * Math.sin(t * 3 + i),
        L = 5 + 3.4 * hasard(i, b + 17),
        bat = 0.5 * Math.sin(t * 11 + i * 2),
        [c, z] = [Math.cos(cap), Math.sin(cap)],
        en = (p, q) => [x + c * p * L - z * q * L, y + z * p * L + c * q * L];
      poly(B.q, [...en(-0.6, 0), ...en(-1.15, -0.34 + bat * 0.3), ...en(-1.0, bat * 0.2), ...en(-1.15, 0.34 + bat * 0.3)], 0.95);
      poly(
        B.c,
        [...en(0.95, 0), ...en(0.42, -0.3), ...en(-0.2, -0.27), ...en(-0.75, 0), ...en(-0.2, 0.27), ...en(0.42, 0.3)],
        0.95,
      );
      poly(melange(B.c, '#ffffff', 0.35), [...en(0.8, 0.03), ...en(0.4, 0.26), ...en(-0.2, 0.22), ...en(-0.6, 0.04)], 0.7);
    }
  }
}
/* des méduses : des lampes molles, qui montent par à-coups et redescendent */
const MEDUSES = [
  [5080, 1810, 17],
  [5320, 1840, 12],
  [5290, 1500, 21],
  [5110, 1430, 13],
  [5400, 1100, 16],
  [5745, 1060, 11],
  [5630, 850, 14],
];
function meduses(r, s, t) {
  const [x0, x1, y0, y1] = large(r, 70);
  MEDUSES.forEach(([X, Y, R], i) => {
    const p = t * (0.55 + 0.1 * hasard(i, 3)) + i * 1.7,
      f = 0.5 + 0.5 * Math.sin(p * 2), // elle se ferme, elle s'ouvre
      x = X + 26 * Math.sin(p * 0.31),
      y = Math.max(Y, s.y + 70) + 34 * Math.sin(p * 0.43) - 7 * Math.sin(p * 2 - 1);
    if (x < x0 || x > x1 || y < y0 || y > y1 || y < s.y + R) return;
    const w = R * entre(1.08, 0.8, f),
      h = R * entre(0.8, 1.06, f);
    lumiere(() => halo('#b9a4ff', x, y, R * 3.6, 0.34, 5));
    for (let j = 0; j < 7; j++) {
      const u = (j / 6 - 0.5) * 1.6,
        L = R * (2.4 + 1.6 * hasard(i, j + 20));
      let [a, b] = [x + u * w, y];
      for (let q = 1; q <= 7; q++) {
        const c = x + u * w * (1 - q * 0.05) + Math.sin(p * 2 - q * 0.75 + j) * 0.12 * R * q ** 0.8,
          d = y + (L * q) / 7;
        poly(j % 2 ? '#a898ec' : '#d6ccff', [a - 0.7, b, a + 0.7, b, c + 0.5, d, c - 0.5, d], 0.8 - q * 0.09);
        [a, b] = [c, d];
      }
    }
    const dome = (e, k0 = 0) => {
      const P = [];
      for (let q = 0; q <= 14; q++) {
        const c = Math.PI * (1 - q / 14);
        P.push(x + Math.cos(c) * w * e, y + k0 - Math.sin(c) ** 0.9 * h * e);
      }
      for (let q = 0; q <= 8; q++) P.push(x + w * e * (1 - q / 4), y + k0 + (q % 2 ? 0.14 : 0.02) * R * e);
      return P;
    };
    poly('#8f7fd8', dome(1), 0.86);
    poly('#c4b6ff', dome(0.68, -h * 0.16), 0.7);
    poly('#fbf4ff', dome(0.3, -h * 0.34), 0.55);
  });
}
/* la baleine : elle passe derrière, une seule fois, et monte un moment avec elle */
const DOS = [
  [0.5, -0.005],
  [0.47, -0.05],
  [0.38, -0.092],
  [0.24, -0.118],
  [0.06, -0.122],
  [-0.1, -0.106],
  [-0.19, -0.094],
  [-0.235, -0.124],
  [-0.25, -0.078],
  [-0.36, -0.046],
  [-0.47, -0.016],
];
const VENTRE = [
  [-0.47, 0.016],
  [-0.34, 0.05],
  [-0.16, 0.098],
  [0.04, 0.128],
  [0.22, 0.132],
  [0.36, 0.1],
  [0.46, 0.048],
];
const BOUCHE = [
  [-0.18, 0.092],
  [-0.12, 0.07],
  [0.08, 0.066],
  [0.26, 0.05],
  [0.4, 0.028],
  [0.49, 0.012],
];
/* la hauteur d'une ligne brisée, à cet endroit */
const aHauteur = (L, x) => {
  const i = Math.max(0, Math.min(L.length - 2, L.findIndex((p, k) => k && p[0] >= x) - 1)),
    [a, b] = [L[i], L[i + 1]];
  return entre(a[1], b[1], borne((x - a[0]) / (b[0] - a[0]), 0, 1));
};
/* d'où elle vient, où elle va : du large jusque derrière la falaise, sans jamais crever la surface */
export function baleine(r, s, t) {
  if (s.y == null || !s.baleine) return;
  const q = (s.t - s.baleine) / 21;
  if (q > 1) return;
  const L = 430,
    X = entre(4830, 6420, q),
    Y = Math.max(s.y + 190, entre(1860, 700, q)) + 12 * Math.sin(t * 0.5),
    penche = -0.2,
    [c, z] = [Math.cos(penche), Math.sin(penche)],
    /* toute sa queue ondule ; sa tête, à peine */
    onde = x => 0.05 * Math.sin(t * 1.15 - x * 4) * borne((0.42 - x) / 0.8, 0.05, 1.2) ** 1.5,
    en = ([x, y]) => {
      const v = y + onde(x);
      return [X + (x * c - v * z) * L, Y + (x * z + v * c) * L];
    },
    a = 1,
    [fonce, clair, ventre] = ['#3b659c', '#5480b2', '#93c0d2'];
  /* la nageoire de l'autre côté, la queue */
  const bat = 0.05 * Math.sin(t * 0.8);
  poly(
    '#223f6c',
    [
      [0.2, 0.08],
      [0.13, 0.1],
      [0.0, 0.2 + bat],
      [-0.03, 0.235 + bat],
      [0.05, 0.2 + bat],
      [0.17, 0.13],
    ]
      .map(en)
      .flat(),
    a,
  );
  poly(
    fonce,
    [
      [-0.45, -0.018],
      [-0.52, -0.05],
      [-0.6, -0.085],
      [-0.57, -0.02],
      [-0.545, 0],
      [-0.575, 0.012],
      [-0.61, 0.05],
      [-0.52, 0.03],
      [-0.45, 0.018],
    ]
      .map(en)
      .flat(),
    a,
  );
  poly(fonce, [...DOS, ...VENTRE].map(en).flat(), a);
  poly(
    clair,
    [...DOS.slice(0, 7), [-0.2, -0.06], [0.0, -0.055], [0.2, -0.05], [0.38, -0.03], [0.48, 0.0]].map(en).flat(),
    0.75 * a,
  );
  /* le ventre pâle et ses sillons */
  const X0 = -0.16,
    X1 = 0.47,
    rang = (k, dy = 0) =>
      Array.from({ length: 15 }, (_, i) => {
        const x = entre(X0, X1, i / 14);
        return en([x, entre(aHauteur(BOUCHE, x), aHauteur(VENTRE, x), k) + dy]);
      });
  poly(ventre, [...rang(0), ...rang(1).reverse()].flat(), a);
  for (let i = 1; i < 6; i++) poly('#4f7da4', [...rang(i / 6), ...rang(i / 6, 0.0035).reverse()].flat(), 0.7 * a);
  /* l'œil, petit et doux */
  const [ox, oy] = en([0.345, 0.012]);
  rond('#1b2f54', ox, oy, 3.6, 3, a, 10);
  rond('#dff0f4', ox + 0.9, oy - 0.9, 1, 1, a, 6);
  /* et la nageoire de ce côté-ci, longue comme un bateau */
  poly(
    '#24426f',
    [
      [0.23, 0.085],
      [0.12, 0.095],
      [-0.02, 0.215 - bat],
      [-0.075, 0.27 - bat],
      [-0.035, 0.265 - bat],
      [0.07, 0.205 - bat],
      [0.19, 0.14],
    ]
      .map(en)
      .flat(),
    a,
  );
}
export function betes(r, s, t) {
  if (s.y == null) return;
  meduses(r, s, t);
  poissons(r, s, t);
}
