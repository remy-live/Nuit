/* 6 bis. LES VIEILLES RUES, À PLAT. La même ville, peinte sur des toiles qui glissent l'une devant l'autre. Doriane marche sur le quai, qu'on voit en coupe : quatre marches à monter, trois à descendre. */
import { entre, hasard } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { promenade } from './promenade.js';
import { barque, barre, boite, clocher, maison, mat, pendre, toile, toits, tonneau } from './toile.js';

const X = 404,
  Y = -68,
  MARCHE = 0.17,
  MONTE = [8.4, 9, 9.6, 10.2],
  DESCEND = [21, 21.7, 22.4];
/* le sol, compté depuis l'origine de la ville */
const quai = u => (MONTE.filter(q => u > q).length - DESCEND.filter(q => u > q).length) * MARCHE;
const RUE = PLAN + 1.3, // les façades
  BORD = PLAN - 0.6; // l'arête du quai

const ROSE = '#d08a80',
  BLEU = '#7f93c4',
  CREME = '#e6cdb6',
  MAUVE = '#a98fb8',
  BRIQUE = '#c4705a',
  VOLET = ['#4f6f98', '#8a4a55', '#587a68'];
const MAISONS = [
  {
    x0: -10,
    x1: -4.2,
    h: 5.2,
    t: 2.2,
    c: MAUVE,
    cheminee: 0.3,
    fen: [
      [0.3, 3.2, 0.8, 1.2],
      [0.74, 3.2, 0.8, 1.2],
    ],
    algues: 3,
  },
  {
    x0: -4.2,
    x1: 1.6,
    h: 5.6,
    t: 3.6,
    c: CREME,
    pignon: 1,
    poutres: 1,
    penche: -0.12,
    cheminee: 0.76,
    porte: [0.25, 1.2, 2.3, '#5a4460'],
    fen: [
      [0.7, 1.25, 1.1, 1.1, VOLET[0]],
      [0.27, 3.7, 0.75, 1.15, VOLET[0]],
      [0.73, 3.7, 0.75, 1.15, VOLET[0]],
      [0.5, 6.5, 0.6, 0.8],
    ],
  },
  {
    x0: 1.6,
    x1: 7.2,
    h: 6.6,
    t: 2.4,
    c: ROSE,
    penche: 0.1,
    cheminee: 0.8,
    lucarne: 0.42,
    porte: [0.72, 1.3, 2.5, '#7a4450'],
    fen: [
      [0.28, 1.3, 0.95, 1.2, VOLET[1]],
      [0.27, 4.2, 0.8, 1.3, VOLET[1]],
      [0.72, 4.2, 0.8, 1.3, VOLET[1]],
    ],
    algues: 5,
  },
  {
    x0: 7.2,
    x1: 11.2,
    h: 5.4,
    t: 3.4,
    c: BLEU,
    pignon: 1,
    y: 0.3,
    porte: [0.56, 1.2, 2.3, '#4c6a8c'],
    fen: [
      [0.3, 3.4, 0.65, 1.1],
      [0.7, 3.4, 0.65, 1.1],
      [0.5, 5.8, 0.6, 0.8],
    ],
  },
  {
    x0: 14.8,
    x1: 20.2,
    h: 7.2,
    t: 2.6,
    c: MAUVE,
    y: 0.68,
    penche: 0.14,
    cheminee: 0.2,
    lucarne: 0.62,
    porte: [0.28, 1.25, 2.4, '#587a68'],
    fen: [
      [0.72, 1.3, 1, 1.2, VOLET[2]],
      [0.27, 4.4, 0.8, 1.3, VOLET[2]],
      [0.72, 4.4, 0.8, 1.3, VOLET[2]],
    ],
    algues: 4,
  },
  {
    x0: 20.2,
    x1: 26,
    h: 5.7,
    t: 3.8,
    c: CREME,
    y: 0.2,
    pignon: 1,
    poutres: 1,
    cheminee: 0.25,
    porte: [0.75, 1.2, 2.3, '#5a4460'],
    fen: [
      [0.3, 1.25, 1.1, 1.1, VOLET[1]],
      [0.27, 3.8, 0.75, 1.1, VOLET[1]],
      [0.73, 3.8, 0.75, 1.1, VOLET[1]],
      [0.5, 6.7, 0.6, 0.8],
    ],
  },
  {
    x0: 26,
    x1: 31.6,
    h: 6.4,
    t: 2.4,
    c: BRIQUE,
    y: 0.17,
    penche: -0.1,
    cheminee: 0.7,
    porte: [0.5, 1.3, 2.4, '#4f3a4c'],
    fen: [
      [0.2, 1.4, 0.8, 1.15],
      [0.8, 1.4, 0.8, 1.15],
      [0.24, 4.1, 0.8, 1.3],
      [0.76, 4.1, 0.8, 1.3],
    ],
    algues: 4,
  },
  {
    x0: 31.6,
    x1: 38,
    h: 5.4,
    t: 2.6,
    c: BLEU,
    y: 0.17,
    cheminee: 0.3,
    fen: [
      [0.3, 3.4, 0.8, 1.2],
      [0.7, 3.4, 0.8, 1.2],
    ],
    algues: 3,
  },
].map((q, i) => ({ ...q, cle: i * 7 + 3 }));

/* la ville haute : trois rangées de toits, de plus en plus pâles, sur la colline */
const colline = (u, h, l) => h * Math.exp(-(((u - 17) / l) ** 2));
const HAUTE = [
  toile(X, Y, PLAN + 44, d => {
    toits(d, -34, 70, u => colline(u, 15, 26), 5, { l: 6, h: 5 });
    clocher(d, 21, 15, 12);
  }),
  toile(X, Y, PLAN + 24, d => toits(d, -26, 60, u => 1 + colline(u, 7.4, 24), 23, { l: 5.4, h: 5 })),
  toile(X, Y, PLAN + 11, d => {
    toits(d, -18, 50, u => 0.6 + colline(u, 2.4, 20), 41, { h: 5.4 });
    /* la seule qui soit allumée : on la découvre au bout de la ruelle */
    d.lueur(13.2, 4.9, 2.6, 0.5);
    d.feu('#ffc878', boite(12.85, 4.4, 13.55, 5.4));
    d.feu('#b0704a', boite(13.17, 4.4, 13.23, 5.4));
    d.feu('#b0704a', boite(12.85, 4.97, 13.55, 5.03));
  }),
];
/* la ruelle, entre deux maisons : un escalier de face, sous une arche */
const ruelle = toile(X, Y, PLAN + 4, d => {
  if (!d.voit(9, 17)) return;
  for (let i = 0; i < 12; i++) {
    const k = i / 12,
      l = entre(3, 1.8, k);
    d.p(i % 2 ? '#8f7a94' : '#85708c', boite(13 - l, 0.5 + i * 0.2, 13 + l, 0.72 + i * 0.2));
  }
  /* l'arche porte un passage d'une maison à l'autre */
  d.p('#8a7690', [9, 4, 10.9, 4, 11.4, 4.7, 12.3, 5.15, 13.7, 5.15, 14.6, 4.7, 15.1, 4, 17, 4, 17, 6.4, 9, 6.4]);
  d.p('#5a5c8a', [8.6, 6.35, 17.4, 6.35, 17, 7.1, 9, 7.1]);
});
/* le quai : le mur qui descend au sable, avec quelques longues pierres ; et, dessus, la bande où l'on marche, qui se voit à peine */
const SOL = [-14, ...[...MONTE, ...DESCEND].flatMap(u => [u - 1e-6, u + 1e-6]), 48];
const PAVE = '#a48ca4',
  QUAI = '#7d6a88';
const peindreLeQuai = (d, t) => {
  const face = SOL.flatMap(u => [u, quai(u)]),
    fond = SOL.slice()
      .reverse()
      .flatMap(u => d.a(RUE, u, quai(u)));
  d.p(QUAI, [...face, 48, -14, -14, -14]);
  for (let i = 0; i < 46; i++) {
    const x = -13 + 60 * hasard(i, 3),
      y = -0.9 - 0.62 * Math.floor(1 + 7 * hasard(i, 4)),
      l = 0.8 + 1.4 * hasard(i, 5);
    if (d.voit(x, x + l)) d.p('#93809c', boite(x, y, x + l, y + 0.5), 0.45);
  }
  d.p(PAVE, [...face, ...fond]);
  /* le nez du quai prend la lune */
  d.p('#c8b4c0', [...face, ...SOL.toReversed().flatMap(u => [u, quai(u) - 0.09])]);
  for (const [u, n, k] of [
    [-6, 5, 4],
    [4.4, 4, 11],
    [15, 6, 17],
    [27, 5, 29],
  ])
    pendre(d, u, u + 2.6, quai(u) - 0.09, n, k, t);
};
/* il passe devant les façades, et sous ses pieds */
const sol = toile(X, Y, BORD, peindreLeQuai, { rang: PLAN + 0.02 });

export const ruesPlat = promenade({
  nom: 'Les vieilles rues, à plat',
  mot: 'La même ville, peinte sur des toiles.',
  x: X,
  large: 31,
  sol: x => Y + quai(x - X),
  mur: 1,
  assise: 0.27,
  vh: 262,
  choses: [
    ...HAUTE,
    ruelle,
    toile(X, Y, RUE, (d, t) => MAISONS.forEach(q => maison(d, q, t))),
    toile(X, Y, RUE - 0.1, d => {
      /* une corde tendue d'une façade à l'autre, et trois fanions passés */
      for (let i = 0; i < 12; i++) {
        const f = k => [2.4 + 6 * k, 5.5 + 0.5 * k - 1.9 * k * (1 - k)];
        d.p('#6a5a70', barre(...f(i / 12), ...f((i + 1) / 12), 0.03));
        if (i % 3 === 1) {
          const [x, y] = f(i / 12);
          d.p(['#c4705a', '#e6cdb6', '#7f93c4'][(i - 1) / 3] || '#c4705a', [x - 0.2, y, x + 0.2, y, x, y - 0.5]);
        }
      }
      tonneau(d, 4.4, 0.02);
      tonneau(d, 5.2, 0, 0.3, '#94664f');
      tonneau(d, 18.7, 0.68, 0.38, '#94664f');
      barque(d, 24.2, 0.32, 4.4, 0.07);
    }),
    sol,
    /* sous le quai, tout près : des bateaux qui attendent. On n'en voit que les mâts. */
    toile(
      X,
      Y,
      PLAN - 4,
      d => {
        mat(d, -3, -7, 14, 0.09);
        mat(d, 18.6, -7, 12.6, -0.12);
      },
      { nuit: 0.5 },
    ),
  ],
});
