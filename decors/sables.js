/* ═════════════ DES SABLES ═════════════
   Le même endroit, la même lune, les mêmes trois pieux : seul change le sable. On choisit, et tout le fond de la mer le prendra.
   Tout est posé sur le relief, en mètres : on marche dessus, on recule, rien ne bouge. */
import { T, TAU, borne, eclat, hasard, melange, poly } from '../film/dessin.js';
import { HEURES } from '../film/ciel.js';
import { NUIT, sableA } from '../monde/paysage.js';
import { PLAN, relief } from '../monde/plan.js';
import { corde, flaque, pieu, pres, rides } from './choses.js';
import { chemin } from './plat.js';
import { promenade } from './promenade.js';

const X = 398,
  LARGE = 24;
/* ce qu'on pose à même le sable : f(o, l, t). o.trace(couleur, points [x, z, hauteur], alpha) ; o.fil(…, largeur) une ligne ; o.voit(z) les x qu'on voit à cette distance. */
const auSol = (z, f) => ({
  z,
  dessin(oe, l, t) {
    const { g } = T,
      en = ([x, q, h = 0]) => {
        const w = Math.max(q, oe.z + 1.3);
        return [oe.X(x, w), oe.Y(relief(x, q) + 0.02 + h, w)];
      };
    f(
      {
        oe,
        dist: q => Math.max(1.3, q - oe.z),
        voit(q) {
          const m = 2 + ((T.W / 2 + 8) * Math.max(1.3, q - oe.z)) / oe.f;
          return [oe.x - m, oe.x + m];
        },
        trace: (c, P, a = 1) => P.some(p => p[1] > oe.z + 1.3) && poly(c, P.flatMap(en), a),
        fil(c, P, a, w) {
          g.globalAlpha *= a;
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineJoin = g.lineCap = 'round';
          g.beginPath();
          P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...en(p)));
          g.stroke();
          g.globalAlpha = 1;
        },
      },
      l,
      t,
    );
  },
});
const creux = (d, k = 0.2) => melange(sableA(d), NUIT.creux, k),
  clarte = (d, k = 0.2) => melange(sableA(d), NUIT.rive, k);

/* des dunes en croissant : le vent vient du large, leur dos est clair et leur ventre à l'ombre. Un seul trait de lune sur la crête. */
const croissant = (x, z, L, h, D, cle) =>
  auSol(z - D, ({ trace, dist, voit }) => {
    const [a, b] = voit(z);
    if (x + L < a || x - L > b || dist(z) < 1.6) return;
    const n = 22,
      sommet = 0.42 + 0.16 * hasard(cle, 1),
      bosse = u => Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(sommet))),
      lieuEn = u => x + (u * 2 - 1) * L,
      crete = chemin(n, u => [lieuEn(u), z - D * 0.5 * bosse(u) ** 2, h * bosse(u) ** 1.3]),
      pied = chemin(n, u => [lieuEn(u), z - D * (0.12 * Math.sin(Math.PI * u) + 0.88 * bosse(u) ** 1.6), 0]),
      dos = chemin(n, u => [lieuEn(u), z + D * 0.9 * Math.sin(Math.PI * u), 0]),
      d = dist(z);
    trace(clarte(d, 0.1), [...dos, ...crete.slice().reverse()]);
    trace(creux(d, 0.26), [...crete, ...pied.slice().reverse()]);
    trace(
      clarte(d, 0.5),
      [...crete, ...crete.map(([p, q, v]) => [p, q, v - (0.03 * h + 0.0022 * d) * (v / h)]).reverse()],
      borne(1 - (d - 12) / 160, 0.12, 0.8),
    );
  });
/* L : la demi-longueur d'une dune ; plus on va loin, plus elles sont grandes et rares */
const dunes = (z0, z1, L, h) => {
  const R = [];
  for (let j = 0, z = z0; z < z1; j++) {
    const q = 1 + 0.014 * Math.max(0, z - PLAN);
    for (let i = -6; i < 8; i++) {
      const c = i * 31 + j * 7,
        e = L * q * (0.75 + 0.5 * hasard(c, 3));
      if (hasard(c, 9) < 0.2) continue;
      const x = X + 12 + (i + 0.5 * (j % 2) + 0.4 * (hasard(c, 5) - 0.5)) * L * 2.4 * q;
      R.push(croissant(x, z + 2 * q * hasard(c, 7), e, h * q * (0.7 + 0.6 * hasard(c, 4)), L * 0.5 * q, c));
    }
    z += L * 0.8 * q;
  }
  return R;
};

/* le sable peigné : le courant y a laissé ses lignes, qui contournent tout ce qui dépasse */
const PIEUX = [
  [X + 15.4, 121.4, 2.7, 0.1],
  [X + 17.6, 124.6, 2.5, -0.08],
  [X + 19, 129.4, 2.6, 0.05],
];
const OBSTACLES = [
  ...PIEUX.map(p => [p[0], p[1], 1.5]),
  [X + 6, 123.6, 2.6],
  [X + 25, 122.4, 2.2],
  [X + 10, 114.6, 1.3],
  [X - 4, 127, 3],
];
const peigne = (z0, z1, pas) => {
  const R = [];
  for (let z = z0; z < z1; z += pas * (1 + Math.max(0, z - PLAN) * 0.05)) R.push(dent(z, pas));
  return R;
};
const dent = (z, pas) =>
  auSol(z - 0.6, ({ fil, voit, dist, oe }) => {
    const d = dist(z - 1);
    if (d < 1.6) return;
    const [a, b] = voit(z + 2),
      e = borne((b - a) / 80, 0.16, 1.2),
      P = [],
      onde = x => z + 0.8 * Math.sin(x * 0.13 + 0.6) + 0.3 * Math.sin(x * 0.31 + z * 0.12),
      cotes = OBSTACLES.map(([u, v]) => Math.sign(onde(u) - v) || 1);
    for (let x = Math.floor(a / e) * e; x < b + e; x += e) {
      let q = onde(x);
      /* contourner : la ligne passe d'un côté ou de l'autre, s'écarte, et revient */
      for (const [i, [u, v, r]] of OBSTACLES.entries()) {
        const s = onde(x) - v,
          w = Math.exp(-(((x - u) / (r * 1.4)) ** 2)) * Math.exp(-Math.abs(s) / (r * 1.1));
        q += w * r * 0.7 * cotes[i];
      }
      P.push([x, q]);
    }
    const w = borne(oe.S(z) * 0.03, 0.14, 0.7),
      k = borne(1.2 - (z - PLAN) / 30, 0, 1);
    fil(NUIT.creux, P, 0.3 * k, w * 1.6);
    fil(
      NUIT.rive,
      P.map(([x, q]) => [x, q + pas * 0.14]),
      0.24 * k,
      w,
    );
  });

/* la grève : de longues lames d'eau, si minces qu'elles ne sont que du ciel couché par terre */
const lame = (x, z, L, l, cle) =>
  auSol(z - l * 1.4, ({ trace, dist, oe }, lampe, t) => {
    const s = oe.S(z);
    if (dist(z) < 1.6 || oe.X(x + L, z) < -10 || oe.X(x - L, z) > T.W + 10) return;
    const bord = (f, c) =>
        chemin(26, u => [
          x + (u * 2 - 1) * L * (0.94 + 0.06 * f),
          z +
            c *
              l *
              f *
              Math.sin(Math.PI * u) ** 0.8 *
              (0.7 + 0.3 * Math.sin(u * 9 + cle * (c + 2)) + 0.2 * Math.sin(u * 21 + cle)) +
            0.3 * l * Math.sin(u * 5 + cle),
        ]),
      forme = f => [...bord(f, 1), ...bord(f, -0.7).reverse()],
      k = borne((z - PLAN) / 60, 0, 1);
    trace(creux(dist(z), 0.4), forme(1.3), 0.55);
    trace(melange('#2b5470', HEURES.nuit.ciel[6], 0.25 + 0.6 * k), forme(1));
    trace(melange('#3f7390', HEURES.nuit.ciel[6], 0.3 + 0.6 * k), forme(0.5), 0.7);
    /* la lune y descend ; la lanterne aussi */
    const lx = T.W * 0.2 - oe.x * 0.05,
      y = q => oe.Y(relief(x, q) + 0.02, q);
    for (let i = 0; i < 7; i++) {
      const w = z + l * 0.7 * (hasard(i, cle) * 2 - 1),
        px = oe.X(x + L * 0.75 * (hasard(i, cle + 5) * 2 - 1), w),
        q = Math.max(0, Math.sin(t * (0.5 + 0.4 * hasard(i, 3)) + i * 2 + cle)),
        c = Math.exp(-(((px - lx) / 46) ** 2));
      eclat(NUIT.eclat, px, y(w), borne(s * 0.5, 1, 9), borne(s * 0.03, 0.12, 0.5), (0.1 + 0.8 * c) * q);
    }
    const a = (lampe.x - 122.7) / 23.5 + 6,
      e = pres(lampe, a, relief(a, z), z, 7);
    if (e > 0.05 && Math.abs(a - x) < L * 0.85)
      for (let i = 0; i < 4; i++)
        eclat('#ffc878', oe.X(a, z) + Math.sin(t * 2 + i) * 0.8, y(z + l * (0.4 - i * 0.25)), s * 0.24, 0.4, 0.7 * e);
  });
const greve = () => {
  const R = [];
  for (let j = 0, z = 113; z < 330; j++, z += (z < PLAN ? 1.7 : 1.3) + Math.max(0, z - PLAN) * 0.12)
    for (let i = -3; i < 5; i++) {
      const c = i * 17 + j * 5,
        e = 1 + Math.max(0, z - PLAN) * 0.03;
      /* là où elle marche, c'est sec */
      if (hasard(c, 2) < 0.15 || Math.abs(z - PLAN) < 0.9) continue;
      /* l'eau cherche le plat : la lame s'arrête là où le sable monte ou descend */
      const x = X + 12 + (i + 0.6 * (hasard(c, 6) - 0.5) + 0.5 * (j % 2)) * 13 * e,
        y = relief(x, z),
        tient = sens => {
          let L = 0;
          while (
            L < (3.5 + 6 * hasard(c, 7)) * e &&
            Math.abs(relief(x + sens * (L + 0.5), z) - y) < 0.24 + 0.006 * Math.max(0, z - PLAN)
          )
            L += 0.5;
          return L;
        },
        [g, d] = [tient(-1), tient(1)];
      if (g + d < 3 * e) continue;
      R.push(lame(x + (d - g) / 2, z, (g + d) / 2, (0.35 + 0.5 * hasard(c, 8)) * e, c));
    }
  return R;
};

/* la laisse de mer : ce que la dernière vague a posé, en longues lignes */
const COULEURS = ['#cfc0b4', '#a88f92', '#7d6a80', '#b9988c', '#8d8398'];
const laisse = (z0, amplitude, serre, cle) =>
  auSol(z0 - amplitude * 1.4 - 0.3, ({ oe, dist, voit }, lampe) => {
    const [a, b] = voit(z0),
      s = oe.S(z0),
      d = dist(z0);
    if (d < 1.6) return;
    const k = Math.exp(-Math.max(0, d - 9) / 40);
    for (let i = Math.floor(a / serre); i < b / serre; i++) {
      const x = (i + hasard(i, cle)) * serre,
        etale = (hasard(i, cle + 1) + hasard(i, cle + 2) - 1) * 1.1,
        z = z0 + amplitude * Math.sin(x * 0.22 + cle) + amplitude * 0.4 * Math.sin(x * 0.61) + etale * 0.5,
        r = s * (0.018 + 0.062 * hasard(i, cle + 3) ** 4),
        px = oe.X(x, z),
        py = oe.Y(relief(x, z), z),
        l = Math.min(0.8, 1.4 * pres(lampe, x, relief(x, z), z, 5)),
        ton = q => melange(melange(melange(q, '#2a2148', 0.4), sableA(d), 1 - k), melange(q, '#ffd894', 0.2), l),
        c = COULEURS[Math.floor(hasard(i, cle + 4) * COULEURS.length)],
        genre = hasard(i, cle + 5);
      if (r < 0.1) continue;
      if (genre < 0.62) {
        /* un galet */
        poly(
          ton(c),
          chemin(9, u => [px + Math.cos(u * TAU * 0.9) * r * 1.3, py - r * 0.35 + Math.sin(u * TAU * 0.9) * r * 0.62]).flat(),
        );
        poly(ton(melange(c, '#f4ead8', 0.3)), [
          px - r,
          py - r * 0.55,
          px - r * 0.3,
          py - r * 0.95,
          px + r * 0.6,
          py - r * 0.8,
          px,
          py - r * 0.5,
        ]);
      } else if (genre < 0.8) {
        /* une coquille : un petit éventail */
        const q = r * 1.7,
          w = hasard(i, 8) * 1.2 - 0.6;
        const V = chemin(6, u => [px + Math.sin(w + (u - 0.5) * 2.2) * q, py - Math.cos(w + (u - 0.5) * 2.2) * q * 0.8]);
        poly(ton('#d9c3b6'), [px, py, ...V.flat()]);
        for (let j = 1; j < 6; j += 2) poly(ton('#a98896'), [px, py, ...V[j], V[j][0] + q * 0.14, V[j][1] + q * 0.04]);
      } else {
        /* un bout d'algue ou de bois */
        const L = r * (3 + 4 * hasard(i, 9)),
          h = (hasard(i, 10) - 0.5) * r * 1.4;
        poly(ton(genre < 0.9 ? '#4a5a58' : '#7a5c50'), [
          px - L,
          py + h,
          px,
          py - r * 0.4,
          px + L,
          py - h,
          px + L * 0.2,
          py + r * 0.14,
        ]);
      }
    }
  });

const lieu = (nom, mot, choses, sable) =>
  promenade({
    nom,
    mot,
    x: X,
    large: LARGE,
    sable,
    choses: [
      ...choses,
      ...PIEUX.map(([x, z, h, penche]) => pieu(x, z, h, { penche })),
      ...PIEUX.slice(1).map((q, i) => {
        const tete = ([x, z, h, p]) => [x + p * (h - 0.6), relief(x, z) - 0.3 + h - 0.6, z];
        return corde(tete(PIEUX[i]), tete(q), 0.5);
      }),
    ],
  });
export const SABLES = [
  lieu('Les rides', 'Celui de maintenant : de petites crêtes, et des pans qui prennent la lune.', [
    rides(118.4, 142),
    rides(111.8, 118, 0.46),
    flaque(X + 8, 123, 3, 1.1, 3),
  ]),
  lieu('Uni', 'Presque rien : des bandes, comme le ciel. C’est la lanterne qui fait tout.', [], { modele: 0, pierres: 0 }),
  lieu(
    'Les croissants',
    'De grandes dunes que le vent a poussées. Un trait de lune sur chaque crête.',
    [...dunes(121.5, 330, 6.4, 1.1), ...dunes(114.2, 116.4, 3.4, 0.45)],
    { modele: 0, pierres: 0 },
  ),
  lieu(
    'Peigné',
    'Le courant a laissé ses lignes, qui contournent tout ce qui dépasse.',
    [peigne(118.1, 144, 0.42), peigne(109, 117.9, 0.4)],
    { modele: 0.35, pierres: 0 },
  ),
  lieu('La grève', 'Encore mouillée : le ciel est couché par terre, en longues lames.', greve(), { modele: 0, pierres: 0 }),
  lieu(
    'La laisse de mer',
    'Galets, coquilles, bouts de bois : ce que la dernière vague a posé.',
    [
      [150, 2, 0.3],
      [138, 1.6, 0.2],
      [129, 1.2, 0.13],
      [123.4, 0.9, 0.08],
      [120, 0.4, 0.2],
      [115.6, 0.5, 0.08],
      [112.6, 0.3, 0.1],
    ].map(([z, amplitude, serre], i) => laisse(z, amplitude, serre, 10 * i)),
    { modele: 0.3, pierres: 0 },
  ),
];
