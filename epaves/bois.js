/* ═════════════ LE BOIS QU'ON A COUPÉ ═════════════
   Le navire est ouvert en long : ici, ce que la coupe a traversé. Des pièces épaisses, aux bords jamais tout à fait droits ; leur dessus prend la lumière. Et les mâts, les barriques, ce qu'on a laissé.
   Tout est rendu en formes, [couleur, points en mètres, opacité] : le navire ne bouge pas, on ne les calcule qu'une fois. */
import { doux, entre, hasard, melange } from '../film/dessin.js';
import { BOIS } from './coque.js';
import { suite } from './plan.js';

const { sin, cos, PI } = Math;
/* le même endroit, toujours le même petit écart : le bois travaille */
const jeu = (i, j, e = 1) => (hasard(i, j) - 0.5) * 2 * e;
const ruban = (haut, bas) => [...haut, ...bas.slice().reverse()];
const n6 = Array.from({ length: 7 }, (_, i) => i / 6);

/* une pièce qui suit une courbe f, d'épaisseur e. bout : a-t-elle cassé, à gauche, à droite ? */
export function piece(f, e, a, b, { c = BOIS.coupe, k = 0, bout = [0, 0] } = {}) {
  const dessus = suite(f, a, b, 0.55),
    dessous = dessus.map(([u, v]) => [u, v - e + jeu(Math.round(u * 7) + k * 31, 2, 0.035)]),
    eclats = (x, s) => [
      [x + 0.42 * s, f(x) - 0.05],
      [x + 0.12 * s, f(x) - e * 0.42],
      [x + 0.62 * s, f(x) - e * 0.6],
      [x + 0.05 * s, f(x) - e * 0.8],
    ];
  return [
    [
      c,
      [...dessus, ...(bout[1] ? eclats(b, 1) : []), ...dessous.slice().reverse(), ...(bout[0] ? eclats(a, -1).reverse() : [])],
      1,
    ],
    [
      BOIS.arete,
      ruban(
        dessus,
        dessus.map(([u, v], q) => [u, v - 0.055 - 0.03 * hasard(q, k)]),
      ),
      1,
    ],
  ];
}
/* un pont : des planches, et dessous les barrots, qu'on voit en bout */
export function plancher(f, a, b, o = {}) {
  const L = [];
  for (let u = Math.ceil(a / 1.28) * 1.28 + 0.2; u < b - 0.2; u += 1.28) {
    const bloc = (w, h) => {
      const v = f(u) - 0.17;
      return [
        [u - w, v],
        [u + w, v],
        [u + w - 0.02, v - h],
        [u - w + 0.02, v - h],
      ];
    };
    L.push([BOIS.nuit, bloc(0.17, 0.32), 1], [melange(BOIS.coupe, BOIS.sombre, 0.35), bloc(0.14, 0.28), 1]);
  }
  L.push(...piece(f, 0.19, a, b, o));
  for (let u = a + 0.9; u < b - 0.3; u += 1.9 + 1.4 * hasard(Math.round(u * 5), 4)) {
    const v = f(u);
    L.push([
      BOIS.sombre,
      [
        [u, v],
        [u + 0.035, v],
        [u + 0.045, v - 0.18],
        [u + 0.01, v - 0.18],
      ],
      0.8,
    ]);
  }
  return L;
}
/* des planches à claire-voie */
export function claireVoie(f, a, b) {
  const L = [];
  for (let u = a; u < b - 0.1; u += 0.46) {
    const i = Math.round(u * 11),
      v = f(u),
      haut = [
        [u, v + jeu(i, 1, 0.02)],
        [u + 0.3, v + jeu(i, 2, 0.02)],
      ];
    L.push(
      [BOIS.coupe, [...haut, [u + 0.29, v - 0.2], [u + 0.02, v - 0.2]], 1],
      [BOIS.arete, [...haut, [u + 0.3, v - 0.055], [u, v - 0.055]], 1],
    );
  }
  return L;
}
/* debout : une cloison, vue par la tranche */
export function montant(g, d, bas, haut, k = 0) {
  const n = Math.max(2, Math.round((haut - bas) / 0.6)),
    bord = (x, j) => Array.from({ length: n + 1 }, (_, q) => [x + jeu(q + k * 17, j, 0.03), entre(bas, haut, q / n)]),
    G = bord(g, 3),
    L = [
      [BOIS.coupe, ruban(G, bord(d, 4)), 1],
      [
        BOIS.arete,
        ruban(
          G,
          G.map(([u, v]) => [u + 0.05, v]),
        ),
        0.55,
      ],
    ];
  for (let v = bas + 0.7; v < haut - 0.2; v += 0.62 + 0.3 * hasard(k, Math.round(v * 3)))
    L.push([
      BOIS.sombre,
      [
        [g, v],
        [d, v + 0.02],
        [d, v - 0.02],
        [g, v - 0.025],
      ],
      0.75,
    ]);
  return L;
}
/* le fond : la quille, les varangues qu'on voit en bout, et le plancher dessus */
export function carene(quille, fond, de, a) {
  const Q = suite(quille, de, a, 0.35),
    vaigre = u => Math.max(quille(u) + 0.3, Math.min(fond(u), quille(u) + 0.62)),
    L = [[BOIS.creux, ruban(Q, suite(vaigre, de + 0.35, a - 0.7, 0.35)), 1]];
  for (let u = 16.4; u < 49; u += 0.64) {
    const [v, w] = [quille(u) + 0.24, Math.min(fond(u) - 0.06, quille(u) + 0.6)];
    if (w > v)
      L.push([
        hasard(Math.round(u * 9), 6) > 0.4 ? BOIS.moyen : BOIS.clair,
        [
          [u - 0.19, v],
          [u + 0.17, v],
          [u + 0.18, w],
          [u - 0.18, w],
        ],
        1,
      ]);
  }
  /* une bande qui longe la quille, entre deux épaisseurs */
  const bande = (d0, d1, c) => {
    const cote = d =>
      Q.map(([u, v], i) => {
        const [p, q] = [Q[Math.max(0, i - 1)], Q[Math.min(Q.length - 1, i + 1)]],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        return [u - ((q[1] - p[1]) / l) * d, v + ((q[0] - p[0]) / l) * d];
      });
    return [c, ruban(cote(d0), cote(d1)), 1];
  };
  L.push(bande(-0.06, 0.3, BOIS.coupe), bande(0.25, 0.3, BOIS.arete));
  return L;
}
/* une courbe : le bras qui porte un pont en avancée. De [u, v], au pied, jusqu'à d plus loin */
export function aisselier(u, v, d, h) {
  const arc = Array.from({ length: 9 }, (_, q) => q / 8).map(t => [u + d * t, v - h + h * Math.pow(t, 0.42)]);
  return [
    [BOIS.creux, [...arc, [u, v]], 1],
    [
      melange(BOIS.coupe, BOIS.sombre, 0.3),
      ruban(
        arc,
        arc.map(([x, y]) => [x + 0.16, y + 0.2]),
      ),
      1,
    ],
  ];
}
/* un mât : un arbre, pas une règle. Il penche, il s'affine, il a cassé */
export function mat(u, bas, haut, e, penche, k) {
  const axe = t => u + penche * t * t + 0.05 * sin(t * 7 + k),
    large = t => e * (1 - 0.35 * t),
    T = Array.from({ length: 13 }, (_, q) => q / 12),
    cote = s => T.map(t => [axe(t) + s * large(t), entre(bas, haut, t)]),
    G = cote(-1),
    [[g, v], [d]] = [G.at(-1), cote(1).at(-1)],
    L = [
      [
        '#2b2136',
        [
          ...G,
          [g + 0.05, v + 0.7],
          [entre(g, d, 0.4), v + 0.2],
          [entre(g, d, 0.6), v + 1.1],
          [entre(g, d, 0.8), v + 0.35],
          ...cote(1).reverse(),
        ],
        1,
      ],
      ['#4b3b50', ruban(G, cote(-0.35)), 1],
    ];
  /* ses cercles de fer */
  for (let y = bas + 1.6; y < haut - 1; y += 2.3 + hasard(k, Math.round(y))) {
    const t = (y - bas) / (haut - bas),
      w = large(t) + 0.03;
    L.push([
      BOIS.nuit,
      [
        [axe(t) - w, y],
        [axe(t) + w, y + 0.03],
        [axe(t) + w, y - 0.13],
        [axe(t) - w, y - 0.16],
      ],
      1,
    ]);
  }
  return L;
}
/* une vergue penchée, et ce qu'il reste de toile : elle pend */
export function voile([a, va], [b, vb]) {
  const long = (w, d, c) => [
      c,
      [
        [a, va + w + d],
        [b, vb + w + d],
        [b, vb - w * 1.3 + d],
        [a, va - w + d],
      ],
      1,
    ],
    vergue = u => entre(va, vb, (u - a) / (b - a)),
    bas = u => va - 2.7 + 0.5 * sin(u * 1.7) + 0.35 * sin(u * 3.9 + 1) + 0.9 * doux(u, b - 2.6, b - 0.2),
    H = suite(vergue, a + 0.8, b - 0.4, 0.34),
    D = H.map(([u]) => [u + 0.12 * sin(u * 2), bas(u)]),
    L = [long(0.11, 0, '#2b2136'), long(0.035, 0.05, '#4b3b50'), ['#57496c', ruban(H, D), 1]];
  for (let i = 1; i < H.length - 2; i += 3)
    L.push([i % 2 ? '#665779' : '#4b3f61', [H[i], H[i + 1], D[i + 1], [D[i][0] + 0.05, entre(D[i][1], H[i][1], 0.12)]], 0.75]);
  return L;
}
/* une barrique, debout ou couchée ; ses douves, ses cercles */
export function barrique([u, v], r, a, k) {
  const Q = (x, y) => [u + x * cos(a) - y * sin(a), v + x * sin(a) + y * cos(a)],
    H = r * 1.25,
    galbe = t => r * (1 - 0.2 * t * t),
    T = Array.from({ length: 11 }, (_, q) => q / 5 - 1),
    cote = (s, e = 0) => T.map(t => Q(s * galbe(t) + e, t * H)),
    L = [
      [BOIS.nuit, ruban(cote(-1, -0.03), cote(1, 0.03)), 1],
      [k ? '#54394a' : '#5c4050', ruban(cote(-1), cote(1)), 1],
      ['#74525a', ruban(cote(-0.92), cote(-0.45)), 0.8],
    ];
  for (const t of [-0.62, 0.62]) {
    const [w, y] = [galbe(t) + 0.02, t * H];
    L.push(['#2f2538', [Q(-w, y + 0.05), Q(w, y + 0.05), Q(w, y - 0.05), Q(-w, y - 0.05)], 1]);
  }
  return L;
}
/* une échelle de bois ; ou de corde, qui pend : souple dit de combien elle ondule */
export function echelle(u, bas, haut, souple = 0) {
  const L = [],
    x = v => u + souple * sin(v * 1.3),
    barre = (a, b, w, c) =>
      L.push([
        c,
        ruban(
          n6.map(t => [x(entre(bas, haut, t)) + a - w, entre(bas, haut, t)]),
          n6.map(t => [x(entre(bas, haut, t)) + b + w, entre(bas, haut, t)]),
        ),
        1,
      ]);
  for (const d of [-0.2, 0.2]) barre(d, d, souple ? 0.025 : 0.055, souple ? '#8a7768' : '#7b5a55');
  for (let v = bas + 0.3; v < haut - 0.05; v += 0.36) {
    const y = v + jeu(Math.round(v * 9), 5, 0.02);
    L.push([
      '#9c7560',
      [
        [x(v) - 0.23, v + 0.045],
        [x(v) + 0.23, y + 0.045],
        [x(v) + 0.23, y - 0.045],
        [x(v) - 0.23, v - 0.045],
      ],
      1,
    ]);
  }
  return L;
}
/* le bossoir : un bras courbe, au bout d'un pont, d'où descend un fil. Il part de [u, v] et arrive à [x, y] */
export function bossoir([u, v], [x, y]) {
  const T = Array.from({ length: 10 }, (_, q) => q / 9),
    axe = T.map(t => [u + (x - u) * Math.pow(t, 2.2), v + (y - v) * sin((t * PI) / 2)]),
    bord = (s, e) =>
      axe.map(([a, b], i) => {
        const w = (0.17 - 0.07 * T[i]) * s + e;
        return [a - w * cos(T[i] * 1.4), b - w * sin(T[i] * 1.4)];
      });
  return [
    ['#2b2136', ruban(bord(1, 0), bord(-1, 0)), 1],
    ['#4b3b50', ruban(bord(1, 0), bord(1, -0.07)), 1],
  ];
}
