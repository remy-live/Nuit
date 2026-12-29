/* 6. LES VIEILLES RUES. La ville que la mer avait prise, peinte sur des toiles qui glissent l'une devant l'autre. Doriane marche sur le quai, qu'on voit en coupe.
   Il est effondré au milieu : il faut monter par la ruelle, passer derrière les maisons, et redescendre plus loin. On monte avec elle : les maisons du quai s'écartent, la rue haute vient au premier plan. */
import { entre, hasard, melange } from '../film/dessin.js';
import { PLAN, relief } from '../monde/plan.js';
import { promenade } from './promenade.js';
import { STYLES } from './styles.js';
import { barque, barre, boite, clocher, fenetre, maison, mat, pendre, sombre, toile, toits, tonneau } from './toile.js';

const X = 404,
  Y = -68,
  LONG = 45,
  MARCHE = 0.17,
  MONTE = [8.4, 9, 9.6, 10.2],
  DESCEND = [21, 21.7, 22.4],
  TROU = [26.6, 32], // là où le quai est tombé
  HAUTE = 3.1, // la rue de derrière, au-dessus de celle du quai
  MAREE = 4.5; // jusqu'où la mer est montée, du temps où elle avait pris la ville
const SABLE = u => relief(X + u, PLAN) - Y;
/* le sol, compté depuis l'origine de la ville */
const quai = u => (MONTE.filter(q => u > q).length - DESCEND.filter(q => u > q).length) * MARCHE;
/* des deux côtés, la même chose : une arête, le sol où elle marche, des façades */
const LARGE = [0.6, 1.3], // de l'arête à ses pieds, de ses pieds aux façades
  RUE = PLAN + LARGE[1], // les façades du quai
  BORD = PLAN - LARGE[0], // l'arête du quai
  MARCHES = [PLAN + 2.7, 13, 0.4], // où est la première, combien, leur giron
  TERRASSE = MARCHES[0] + (MARCHES[1] - 1) * MARCHES[2], // l'arête de la rue haute ; et le dos des maisons du quai
  FOND = TERRASSE + LARGE[0],
  RUE_HAUTE = FOND + LARGE[1];

const ROSE = '#cf8c80',
  BLEU = '#7f92bc',
  CREME = '#e2c6a4',
  MAUVE = '#a88cb4',
  BRIQUE = '#b9695a',
  VOLET = ['#4f6f98', '#8a4a55', '#587a68'];
/* à l'étage, les fenêtres sont à la hauteur de la rue de derrière : on l'y voit passer */
const etage = (y, volets, ...x) => x.map(u => [u, y, 0.84, 1.4, volets]);
const MAISONS = [
  { x0: -10, x1: -4.2, h: 5.2, t: 2.2, c: MAUVE, cheminee: 0.3, fen: etage(3.2, 0, 0.3, 0.74), algues: 3 },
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
    fen: [[0.7, 1.25, 1.1, 1.1, VOLET[0]], ...etage(3.7, VOLET[0], 0.27, 0.73), [0.5, 6.5, 0.6, 0.8]],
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
    fen: [[0.28, 1.3, 0.95, 1.2, VOLET[1]], ...etage(4.2, VOLET[1], 0.27, 0.72)],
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
    fen: [[0.72, 1.3, 1, 1.2, VOLET[2]], ...etage(3, VOLET[2], 0.2, 0.5, 0.8)],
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
    fen: [[0.3, 1.25, 1.1, 1.1, VOLET[1]], ...etage(3.5, VOLET[1], 0.27, 0.73), [0.5, 6.7, 0.6, 0.8]],
  },
  {
    x0: 26,
    x1: 32.2,
    h: 6.4,
    t: 2.4,
    c: BRIQUE,
    y: 0.17,
    penche: -0.1,
    cheminee: 0.7,
    porte: [0.5, 1.3, 2.4, '#4f3a4c'],
    fen: [[0.2, 1.4, 0.8, 1.15], [0.8, 1.4, 0.8, 1.15], ...etage(3.5, 0, 0.18, 0.5, 0.82)],
    algues: 4,
  },
  {
    x0: 35.8,
    x1: 41,
    h: 5.6,
    t: 2.6,
    c: BLEU,
    y: 0.17,
    cheminee: 0.3,
    porte: [0.3, 1.2, 2.3, '#4c6a8c'],
    fen: etage(3.5, VOLET[0], 0.28, 0.72),
    algues: 3,
  },
  {
    x0: 41,
    x1: 46.4,
    h: 5.8,
    t: 3.4,
    c: ROSE,
    y: 0.17,
    pignon: 1,
    poutres: 1,
    cheminee: 0.74,
    porte: [0.5, 1.2, 2.3, '#7a4450'],
    fen: [...etage(3.8, VOLET[2], 0.28, 0.72), [0.5, 6.4, 0.6, 0.8]],
  },
  { x0: 46.4, x1: 53, h: 6.2, t: 2.4, c: MAUVE, y: 0.17, cheminee: 0.4, fen: etage(3.8, 0, 0.3, 0.7), algues: 4 },
].map((q, i) => ({ ...q, cle: i * 7 + 3, mer: MAREE }));
/* les deux ruelles, entre leurs deux murs */
const RUELLES = [
  [11.2, 14.8],
  [32.2, 35.8],
];
/* LA RUE HAUTE ── ses maisons, posées sur la terrasse. Une seule fenêtre est allumée : on la découvre au bout de la première ruelle. */
const HAUTES = [
  [5.8, 5, 2.4, CREME, { pignon: 1, porte: [0.3, 1.2, 2.3, '#5a4460'], fen: etage(3.3, VOLET[1], 0.3, 0.72) }],
  [
    5.2,
    5.8,
    2.2,
    BRIQUE,
    { cheminee: 0.7, porte: [0.7, 1.2, 2.3, '#4f3a4c'], fen: [[0.28, 1.3, 1, 1.2, 0], ...etage(3.6, 0, 0.28, 0.72)] },
  ],
  [4.6, 5.2, 3.2, MAUVE, { pignon: 1, porte: [0.5, 1.2, 2.3, '#587a68'], fen: [[0.5, 5.4, 0.6, 0.8]] }],
  [
    5.4,
    6.2,
    2.4,
    BLEU,
    {
      cheminee: 0.24,
      lucarne: 0.62,
      porte: [0.16, 1.2, 2.3, '#4c6a8c'],
      fen: [[0.44, 2.2, 0.84, 1.3, VOLET[0]], [0.78, 2.2, 0.84, 1.3, VOLET[0]], ...etage(4.3, 0, 0.44, 0.78)],
    },
  ],
  [
    6,
    5.2,
    3.6,
    ROSE,
    {
      pignon: 1,
      poutres: 1,
      cheminee: 0.74,
      porte: [0.7, 1.25, 2.4, '#7a4450'],
      fen: [[0.3, 1.3, 1.1, 1.1, VOLET[2], 1], ...etage(3.5, VOLET[2], 0.28, 0.72)],
    },
  ],
  [
    5,
    5.8,
    2.2,
    CREME,
    { cheminee: 0.3, porte: [0.3, 1.2, 2.3, '#5a4460'], fen: [[0.72, 1.3, 0.9, 1.2, 0], ...etage(3.7, VOLET[0], 0.3, 0.72)] },
  ],
  [5.2, 5, 3.4, BRIQUE, { pignon: 1, porte: [0.5, 1.3, 2.4, '#4f3a4c'], fen: etage(3.3, VOLET[1], 0.28, 0.72) }],
  [
    5.6,
    6.4,
    2.2,
    MAUVE,
    {
      cheminee: 0.76,
      lucarne: 0.4,
      porte: [0.72, 1.2, 2.3, '#587a68'],
      fen: [[0.3, 1.3, 1, 1.2, VOLET[2]], ...etage(3.9, 0, 0.22, 0.5, 0.78)],
    },
  ],
  [
    5.2,
    5.2,
    3.4,
    BLEU,
    {
      pignon: 1,
      poutres: 1,
      porte: [0.28, 1.2, 2.3, '#4c6a8c'],
      fen: [[0.7, 1.3, 1, 1.1, VOLET[0]], ...etage(3.5, VOLET[0], 0.28, 0.72)],
    },
  ],
  [5.6, 5.6, 2.4, ROSE, { cheminee: 0.3, porte: [0.6, 1.2, 2.3, '#7a4450'], fen: etage(3.6, 0, 0.3, 0.7) }],
  [6, 5.2, 3.2, CREME, { pignon: 1, porte: [0.4, 1.2, 2.3, '#5a4460'], fen: etage(3.4, VOLET[1], 0.3, 0.7) }],
  [6, 6, 2.4, MAUVE, { cheminee: 0.6, porte: [0.5, 1.2, 2.3, '#587a68'], fen: etage(3.6, VOLET[0], 0.3, 0.7) }],
].reduce((L, [l, h, t, c, o], i) => {
  const x0 = L.at(-1)?.x1 ?? -9.6;
  return [...L, { x0, x1: x0 + l, y: HAUTE, h, t, c, cle: i * 5 + 31, mer: MAREE, ...o }];
}, []);
const PAVE = '#a08a9a',
  QUAI = '#7d6a80';
/* les bords du quai, morceau par morceau, marche par marche */
const MORCEAUX = [
  [-14, TROU[0]],
  [TROU[1], LONG + 14],
].map(([a, b]) => [a, ...[...MONTE, ...DESCEND].filter(u => u > a && u < b).flatMap(u => [u - 1e-6, u + 1e-6]), b]);

/* la ville haute : trois rangées de toits, de plus en plus pâles, sur la colline */
const colline = (u, h, l) => h * Math.exp(-(((u - 19) / l) ** 2));
function peindreAuLoin(d) {
  toits(d, -34, 84, u => colline(u, 15, 28), 5, { l: 6, h: 5 });
  clocher(d, 23, 15, 12);
}
const peindrePlusPres = d => toits(d, -26, 74, u => 1 + colline(u, 7.4, 26), 23, { l: 5.4, h: 5 });
/* derrière la rue haute, d'autres toits */
const peindreEnFace = d => toits(d, -18, 64, u => 2.2 + colline(u, 2.4, 24), 41, { h: 5.4 });
const peindreLesHautes = (d, t) => {
  HAUTES.forEach(q => maison(d, q, t));
  tonneau(d, 18.3, HAUTE, 0.38);
  tonneau(d, 19.2, HAUTE, 0.3, '#94664f');
  tonneau(d, 30.4, HAUTE, 0.36, '#94664f');
  barque(d, 24.6, HAUTE + 0.12, 4, -0.05, '#8a5a64');
};
/* un sol qu'on voit en coupe : le mur qui descend, quelques longues pierres, la bande où l'on marche, et son nez qui prend la lune. bord : l'arête ; L : ses morceaux ; haut(u) */
function terrasse(d, L, haut, fond, cle, plein = () => true) {
  for (const M of L) {
    const face = M.flatMap(u => [u, haut(u)]),
      derriere = M.toReversed().flatMap(u => d.a(fond, u, haut(u)));
    d.p(QUAI, [...face, M.at(-1), -14, M[0], -14]);
    d.p(PAVE, [...face, ...derriere]);
    d.p('#c4b0b8', [...face, ...M.toReversed().flatMap(u => [u, haut(u) - 0.09])]);
  }
  for (let i = 0; i < 60; i++) {
    const x = -13 + 72 * hasard(i, cle),
      l = 0.8 + 1.4 * hasard(i, cle + 2),
      y = haut(x) - 0.9 - 0.62 * Math.floor(1 + 7 * hasard(i, cle + 1));
    if (plein(x, x + l) && d.voit(x, x + l)) d.p('#93809c', boite(x, y, x + l, y + 0.5), 0.45);
  }
}
const peindreLaTerrasse = d => terrasse(d, [[-14, LONG + 14]], () => HAUTE, RUE_HAUTE, 13);
/* les marches, de la plus haute à la plus proche : chacune a sa place, dessus et devant. Sur les côtés, le mur qui les porte. */
function peindreLesMarches(d) {
  const [z0, n, giron] = MARCHES;
  for (const [a, b] of RUELLES) {
    if (!d.voit(a - 6, b + 6)) continue;
    const bas = quai((a + b) / 2),
      h = (HAUTE - bas) / n,
      /* un rectangle, d'une ruelle à l'autre bord, entre deux arêtes */
      pan = (z, y, w, v) => [...d.a(z, a, y), ...d.a(z, b, y), ...d.a(w, b, v), ...d.a(w, a, v)];
    for (const u of [a, b])
      d.p('#54465f', [
        ...d.a(z0, u, bas - 0.4),
        ...d.a(z0, u, bas + h),
        ...d.a(TERRASSE, u, HAUTE),
        ...d.a(TERRASSE, u, bas - 0.4),
      ]);
    for (let i = n - 1; i >= 0; i--) {
      const z = z0 + i * giron,
        y = bas + (i + 1) * h;
      /* le dessus, si on le voit d'ici, puis le devant */
      d.p('#b39cab', pan(z + giron, y, z, y));
      d.p(i % 2 ? '#86718c' : '#8d7893', pan(z, y - (i ? h : h + 0.4), z, y));
    }
    /* et le palier du bas, jusqu'au quai */
    d.p(PAVE, pan(RUE - 0.2, bas, z0, bas));
  }
}
/* les deux murs d'une ruelle, celui de gauche, celui de droite : la maison, et où est ce mur à la hauteur v, comptée depuis le quai */
const MURS = RUELLES.map(([a, b]) =>
  [MAISONS.find(q => q.x1 === a), MAISONS.find(q => q.x0 === b)].map((q, i) => ({
    ...q,
    en: v => (i ? q.x0 : q.x1) + ((q.penche || 0) * (v - (q.y || 0))) / q.h,
  })),
);
/* LE PASSAGE ── une porte de pierre sous une maison qui enjambe la ruelle ; puis les marches, à ciel ouvert, entre deux murs dont les pierres filent vers le fond ; en haut, une seconde arche, plus fine, qui encadre la rue haute. */
const VOUTE = 2.3, // de quoi elle s'enfonce
  PIERRE = '#8d7a94',
  SECONDE = [TERRASSE - 1.3, TERRASSE - 0.8];
/* l'ouverture d'une arche, d'un pied à l'autre : deux montants, un arc. e : de combien elle est en retrait des murs ; bas, naissance : où commencent les montants, puis l'arc */
const ouverture = (a, b, e, bas, naissance, n = 12) => {
  const c = (a + b) / 2,
    r = (b - a) / 2 - e;
  return [
    [c - r, bas],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const w = Math.PI * (1 - i / n);
      return [c + r * Math.cos(w), naissance + r * 0.94 * Math.sin(w)];
    }),
    [c + r, bas],
  ];
};
/* ce qu'on voit sous une arche, d'une distance à l'autre */
const dessous = (d, P, z, w) => [...P.flatMap(q => d.a(z, ...q)), ...P.toReversed().flatMap(q => d.a(w, ...q))];
/* une ligne sur un mur qui s'éloigne */
const fil = (d, en, z, v, w, u, l) => [
  ...d.a(z, en(v), v),
  ...d.a(w, en(u), u),
  ...d.a(w, en(u), u + l),
  ...d.a(z, en(v), v + l),
];

function peindreLesRuelles(d) {
  const [z0, n, giron] = MARCHES;
  RUELLES.forEach(([a, b], j) => {
    if (!d.voit(a - 6, b + 6)) return;
    const bas = quai((a + b) / 2);
    MURS[j].forEach(({ y = 0, h, c, en, cle }, droite) => {
      const pan = (v, w, z = RUE, q = TERRASSE) => [
          ...d.a(z, en(v), v),
          ...d.a(z, en(w), w),
          ...d.a(q, en(w), w),
          ...d.a(q, en(v), v),
        ],
        haut = y + h,
        mur = sombre(c, 0.3),
        joint = sombre(c, 0.62),
        vers = droite ? -1 : 1;
      d.p(mur, pan(y - 0.4, haut + 0.1));
      d.p(melange(sombre(c, 0.44), '#3f5a5c', 0.12), pan(y - 0.4, MAREE));
      /* les rangs de pierres : tous vont au même point, là-bas */
      for (let v = bas + 0.75, i = 0; v < haut - 0.3; v += 0.75, i++) {
        d.p(joint, fil(d, en, RUE, v, TERRASSE, v, 0.035), 0.6);
        for (let q = RUE + 0.5 + 1.1 * hasard(i, cle); q < TERRASSE; q += 1.25 + 0.5 * hasard(i, cle + 3))
          d.p(
            joint,
            [
              ...d.a(q, en(v), v),
              ...d.a(q, en(v + 0.75), v + 0.75),
              ...d.a(q + 0.05, en(v + 0.75), v + 0.75),
              ...d.a(q + 0.05, en(v), v),
            ],
            0.45,
          );
      }
      /* l'avancée du toit, au-dessus de la ruelle */
      const bord = (z, v, e) => d.a(z, en(v) + vers * e, v);
      d.p(sombre('#5a5c8a', 0.4), [
        ...bord(RUE, haut, 0),
        ...bord(RUE, haut - 0.12, 0.42),
        ...bord(TERRASSE, haut - 0.12, 0.42),
        ...bord(TERRASSE, haut, 0),
      ]);
      d.p('#5a5c8a', [
        ...bord(RUE, haut - 0.12, 0.42),
        ...bord(RUE, haut + 0.1, 0.42),
        ...bord(TERRASSE, haut + 0.1, 0.42),
        ...bord(TERRASSE, haut - 0.12, 0.42),
      ]);
      /* le limon : une longue pierre claire qui monte avec les marches */
      const pierre = sombre(c, 0.16);
      d.p(pierre, fil(d, en, RUE, bas + 0.1, z0 - giron, bas + 0.1, 0.16));
      d.p(pierre, fil(d, en, z0 - giron, bas + 0.1, TERRASSE - giron / 2, HAUTE + 0.1, 0.16));
    });
  });
}
/* la seconde arche, en haut des marches */
function peindreLesSecondes(d) {
  for (const [a, b] of RUELLES) {
    const P = ouverture(a, b, 0.05, 4.9, 4.9),
      [z, w] = SECONDE;
    d.p(sombre(PIERRE, 0.42), dessous(d, P, z, w));
    d.p(sombre(PIERRE, 0.14), [...P.flatMap(q => d.a(z, ...q)), ...d.a(z, b, 7.2), ...d.a(z, a, 7.2)]);
    d.p(sombre('#5a5c8a', 0.1), [...d.a(z, a, 7.2), ...d.a(z, b, 7.2), ...d.a(z, b, 7.45), ...d.a(z, a, 7.45)]);
  }
}
/* sous la voûte : des anneaux de pierre, de plus en plus sombres, puis le dernier que la lumière du fond éclaire */
function peindreLesVoutes(d) {
  for (const [a, b] of RUELLES) {
    const P = ouverture(a, b, 0.22, quai((a + b) / 2) - 0.1, 3.05),
      N = 4;
    for (let i = 0; i < N; i++) {
      const [z, w] = [RUE + (VOUTE * i) / N, RUE + (VOUTE * (i + 1)) / N];
      d.p(sombre(PIERRE, [0.4, 0.54, 0.66, 0.5][i]), dessous(d, P, z, w));
      /* les joints, un anneau sur deux décalé */
      for (let k = 1 + (i % 2); k < P.length - 1; k += 2)
        d.p(
          sombre(PIERRE, 0.74),
          [...d.a(z, ...P[k]), ...d.a(w, ...P[k]), ...d.a(w, P[k][0], P[k][1] - 0.05), ...d.a(z, P[k][0], P[k][1] - 0.05)],
          0.5,
        );
    }
  }
}
/* la maison qui enjambe : sa porte de pierre taillée, sa fenêtre, son toit. Vue de la rue, elle est dans l'alignement des autres. */
function peindreLesPortes(d, t) {
  for (const [a, b] of RUELLES) {
    const bas = quai((a + b) / 2) - 0.1,
      P = ouverture(a, b, 0.22, bas, 3.05),
      D = ouverture(a, b, -0.24, bas, 3.05),
      c = (a + b) / 2,
      mur = '#a08aa2';
    /* le mur au-dessus de l'arc */
    d.p(mur, [...D.slice(1, -1).flat(), b + 0.02, 6.5, a - 0.02, 6.5]);
    d.p(sombre(mur, 0.2), boite(a, 6.15, b, 6.5), 0.8);
    /* les claveaux : un clair, un sombre ; la clef dépasse */
    for (let k = 0; k < P.length - 1; k++) {
      const clef = k === (P.length - 1) >> 1;
      d.p(sombre(PIERRE, clef ? -0.02 : k % 2 ? 0.02 : 0.12), [...P[k], ...P[k + 1], ...D[k + 1], ...D[k]]);
    }
    const n = 5;
    for (const [i, k] of [
      [0, 0],
      [P.length - 1, D.length - 1],
    ])
      for (let q = 0; q < n; q++) {
        const [u, v] = [bas + ((3.05 - bas) * q) / n, bas + ((3.05 - bas) * (q + 1)) / n],
          l = q % 2 ? 0 : (i ? 1 : -1) * 0.16;
        d.p(sombre(PIERRE, q % 2 ? 0.12 : 0.02), [P[i][0], u, D[k][0] + l, u, D[k][0] + l, v, P[i][0], v]);
      }
    const haut = 3.05 + 0.94 * ((b - a) / 2 - 0.22);
    d.p(sombre(PIERRE, 0), [c - 0.17, haut - 0.08, c + 0.17, haut - 0.08, c + 0.25, haut + 0.62, c - 0.25, haut + 0.62]);
    /* le toit, d'une maison à l'autre */
    const R = [a - 0.1, 6.45, b + 0.1, 6.45, b - 0.2, 7.5, a + 0.2, 7.5];
    d.p('#5a5c8a', R);
    d.p(sombre('#5a5c8a', 0.16), barre(a + 0.1, 6.85, b - 0.2, 6.85, 0.05));
    d.p(sombre('#5a5c8a', 0.16), barre(a + 0.4, 7.18, b - 0.5, 7.18, 0.05));
    d.p(sombre('#5a5c8a', 0.42), boite(a - 0.1, 6.38, b + 0.1, 6.5));
    fenetre(d, [c, 5.32, 0.8, 0.78], mur, 0, 0, a);
    pendre(d, a + 0.3, b - 0.3, 6.38, 3, a * 3, t);
  }
}
function peindreLesFacades(d, t) {
  /* sous la rue, là où le quai manque : les fondations */
  d.p('#5f5068', boite(TROU[0] - 1, -14, TROU[1] + 1, 0.3));
  MAISONS.forEach(q => maison(d, q, t));
}
/* ce qui est posé contre les murs */
function peindreLaRue(d) {
  /* une corde tendue d'une façade à l'autre, et quelques fanions passés */
  const f = k => [2.4 + 6 * k, 5.5 + 0.5 * k - 1.9 * k * (1 - k)];
  for (let i = 0; i < 12; i++) d.p('#6a5a70', barre(...f(i / 12), ...f((i + 1) / 12), 0.03));
  ['#b9695a', '#e2c6a4', '#7f92bc', '#b9695a'].forEach((c, i) => {
    const [x, y] = f((3 * i + 1) / 12);
    d.p(c, [x - 0.2, y, x + 0.2, y, x, y - 0.5]);
  });
  tonneau(d, 4.4, 0.02);
  tonneau(d, 5.2, 0, 0.3, '#94664f');
  tonneau(d, 18.7, 0.68, 0.38, '#94664f');
  barque(d, 39.4, 0.32, 4.4, 0.07);
}
/* le quai */
function peindreLeQuai(d, t) {
  terrasse(d, MORCEAUX, quai, RUE, 3, (a, b) => b < TROU[0] || a > TROU[1]);
  /* les pierres tombées, à demi dans le sable, et l'échelle scellée d'un côté */
  for (const [u, l, h, a] of [
    [28, 1.3, 0.7, 0.14],
    [29.6, 1, 0.9, -0.2],
    [30.9, 1.2, 0.6, 0.3],
  ]) {
    const y = SABLE(u) + 0.1;
    d.p('#8b7790', [u - l / 2, y - 0.6, u + l / 2, y - 0.6 + a * l, u + l / 2 - a * h, y + h + a * l, u - l / 2 - a * h, y + h]);
  }
  const [x, bas] = [TROU[0] + 0.32, SABLE(TROU[0] + 0.6)];
  for (const u of [-0.2, 0.2]) d.p('#a8604a', barre(x + u, bas, x + u, quai(TROU[0]) + 0.7, 0.05));
  for (let y = bas + 0.3; y < quai(TROU[0]); y += 0.3) d.p('#a8604a', barre(x - 0.2, y, x + 0.2, y, 0.04));
  for (const [u, n, k] of [
    [-6, 5, 4],
    [4.4, 4, 11],
    [15, 6, 17],
    [37, 5, 29],
  ])
    pendre(d, u, u + 2.6, quai(u) - 0.09, n, k, t);
}

const ville = style => {
  const la = (z, peindre, o) => toile(style, X, Y, z, peindre, o);
  return promenade({
    nom: style.nom,
    mot: style.mot,
    x: X,
    large: LONG,
    sol: x => (x > X + TROU[0] && x < X + TROU[1] ? relief(x, PLAN) : Y + quai(x - X)),
    coupes: TROU.map(u => X + u),
    echelles: [[X + TROU[0] + 0.32, Y + quai(TROU[0]), Y + SABLE(TROU[0] + 0.6), -1]],
    fond: {
      z: FOND,
      sol: () => Y + HAUTE,
      de: X + RUELLES[0][0] + 0.4,
      a: X + RUELLES[1][1] - 0.6,
      passages: RUELLES.map(([a, b]) => [X + a, X + b]),
      marches: MARCHES,
    },
    mur: 1,
    assise: 0.27,
    vh: [262, 214],
    choses: ({ coulisse }) => [
      la(PLAN + 44, peindreAuLoin),
      la(PLAN + 24, peindrePlusPres),
      la(PLAN + 13, peindreEnFace),
      la(RUE_HAUTE, peindreLesHautes),
      la(TERRASSE, peindreLaTerrasse, { rang: FOND + 0.1 }),
      la(TERRASSE, peindreLesMarches, { rang: FOND + 0.05 }),
      /* ce qui suit nous cache la rue haute : quand on y monte, cela s'écarte */
      la(TERRASSE, peindreLesRuelles, { coulisse, rang: FOND + 0.02 }),
      la(SECONDE[1], peindreLesSecondes, { coulisse, rang: SECONDE[0] }),
      la(RUE + VOUTE, peindreLesVoutes, { coulisse }),
      la(RUE, peindreLesFacades, { coulisse }),
      la(RUE, peindreLesPortes, { coulisse, rang: RUE - 0.02 }),
      la(RUE - 0.1, peindreLaRue, { coulisse }),
      /* il passe devant les façades, et sous ses pieds */
      la(BORD, peindreLeQuai, { coulisse, rang: PLAN + 0.02 }),
      /* sous le quai, tout près : des bateaux qui attendent. On n'en voit que les mâts. */
      la(
        PLAN - 4,
        d => {
          mat(d, -4, -7, 14, 0.09);
          mat(d, 29, -8, 13, -0.12);
          mat(d, 47, -9, 15, 0.1);
        },
        { coulisse, nuit: 0.5 },
      ),
    ],
  });
};
export const VILLES = STYLES.map(ville);
