/* 6. LES VIEILLES RUES. La ville que la mer avait prise, peinte sur des toiles qui glissent l'une devant l'autre. Doriane marche sur le quai, qu'on voit en coupe.
   Il est effondré au milieu : il faut monter par la ruelle, passer derrière les maisons, et redescendre plus loin. Derrière, on ne la voit plus : on voit sa lumière, et son ombre. */
import { T, aPart, entre, hasard, placer, reposer } from '../film/dessin.js';
import { rayonner } from '../monde/clarte.js';
import { K, PLAN, relief } from '../monde/plan.js';
import { promenade } from './promenade.js';
import { STYLES } from './styles.js';
import { barque, barre, boite, clocher, contour, maison, mat, pendre, toile, toits, tonneau } from './toile.js';

const X = 404,
  Y = -68,
  LONG = 45,
  MARCHE = 0.17,
  MONTE = [8.4, 9, 9.6, 10.2],
  DESCEND = [21, 21.7, 22.4],
  TROU = [26.6, 32], // là où le quai est tombé
  HAUTE = 3.1; // la rue de derrière, au-dessus de celle du quai
const SABLE = u => relief(X + u, PLAN) - Y;
/* le sol, compté depuis l'origine de la ville */
const quai = u => (MONTE.filter(q => u > q).length - DESCEND.filter(q => u > q).length) * MARCHE;
const RUE = PLAN + 1.3, // les façades
  BORD = PLAN - 0.6, // l'arête du quai
  FOND = PLAN + 6; // la rue de derrière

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
].map((q, i) => ({ ...q, cle: i * 7 + 3 }));
/* les deux ruelles : leur milieu, et jusqu'où elles s'ouvrent */
const RUELLES = [
  [13, 11.2, 14.8],
  [34, 32.2, 35.8],
];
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
function peindreEnFace(d) {
  toits(d, -18, 64, u => 0.6 + colline(u, 2.4, 24), 41, { h: 5.4 });
  /* la seule qui soit allumée : on la découvre au bout de la ruelle */
  d.lueur(13.2, 5.9, 2.6, 0.5);
  d.feu('#ffc878', boite(12.85, 5.4, 13.55, 6.4));
  d.feu('#b0704a', boite(13.17, 5.4, 13.23, 6.4));
  d.feu('#b0704a', boite(12.85, 5.97, 13.55, 6.03));
}
/* la rue de derrière, et les marches qui y montent : on les voit de face */
function peindreLesMarches(d) {
  d.p(PAVE, boite(-14, HAUTE - 0.1, LONG + 14, HAUTE + 0.05));
  d.p('#7a6880', boite(-14, -14, LONG + 14, HAUTE - 0.1));
  for (const [m, a, b] of RUELLES)
    for (let i = 0, n = 13; i < n; i++) {
      const l = entre(((b - a) / 2) * 1.5, 1.9, i / n),
        y = entre(0.2, HAUTE, i / n);
      d.p(i % 2 ? '#94809a' : '#89748e', boite(m - l, y, m + l, HAUTE + 0.02));
    }
}
/* l'arche porte un passage d'une maison à l'autre */
const peindreLesArches = d => {
  for (const [m] of RUELLES) {
    const P = [-4, 5.7, -2, 5.7, -1.5, 6.3, -0.7, 6.7, 0.7, 6.7, 1.5, 6.3, 2, 5.7, 4, 5.7, 4, 8, -4, 8];
    d.p(
      '#8a7690',
      P.map((v, i) => (i % 2 ? v : v + m)),
    );
    d.p('#5a5c8a', [m - 4.4, 7.95, m + 4.4, 7.95, m + 4, 8.7, m - 4, 8.7]);
  }
};
/* les façades. vitres : ce qu'elles ont de transparent */
const peindreLesFacades = vitres => (d, t) => {
  vitres.length = 0;
  /* sous la rue, là où le quai manque : les fondations */
  d.p('#5f5068', boite(TROU[0] - 1, -14, TROU[1] + 1, 0.3));
  MAISONS.forEach(q => maison({ ...d, vitres }, q, t));
};
/* quand elle passe derrière : le mur s'éclaire comme une feuille de papier devant une lampe, on y voit son ombre ; et aux fenêtres, elle est toute nette */
const OMBRE = '#150e28',
  FEU = '#ffc878';
const peindreSonOmbre = (plans, vitres) => (d, t, r) => {
  if (!plans.derriere) return;
  const o = plans.ou();
  if (o.z < RUE + 1.4) return;
  T.g.shadowColor = 'transparent';
  const { g } = T,
    { m, P } = r.scene,
    [x, y] = d.a(o.z, o.x - X, o.y - Y),
    s = d.grandeur(o.z),
    chezElle = f => placer(x, -y, s / K, 0, () => plans.chezElle(f)),
    lum = m.lampe.lum,
    decouper = formes => {
      g.beginPath();
      for (const q of formes) {
        for (let i = 0; i < q.length; i += 2) g[i ? 'lineTo' : 'moveTo'](q[i], -q[i + 1]);
        g.closePath();
      }
      g.clip();
    };
  g.save();
  decouper(MAISONS.filter(q => q.x1 > x - 7 && q.x0 < x + 7).map(contour));
  chezElle(() => rayonner(m.lampe, t, 0.75));
  aPart(x - 1.6, -y - 2.2, 3.2, 2.4, 0.6, 'source-over', () => chezElle(() => r.elle(() => OMBRE, T.g)));
  g.restore();
  /* aux fenêtres */
  const lx = x + ((m.lampe.x - P.x) / K) * s,
    claires = vitres
      .map(([u, v, l, h]) => [u, v, l, h, lum * Math.max(0, 1 - Math.hypot(u - lx, (v + h / 2 - y - 0.8) * 0.8) / 3.4)])
      .filter(q => q[4] > 0.02);
  if (!claires.length) return;
  for (const [u, v, l, h, k] of claires) d.feu(FEU, boite(u - l / 2, v, u + l / 2, v + h), Math.min(1, k * 1.5));
  g.save();
  decouper(claires.map(([u, v, l, h]) => boite(u - l / 2, v, u + l / 2, v + h)));
  reposer(0.94, 'source-over');
  g.restore();
  for (const [u, v, l, h] of claires) {
    d.feu('#6a4038', boite(u - 0.03, v, u + 0.03, v + h));
    d.feu('#6a4038', boite(u - l / 2, v + h * 0.6 - 0.03, u + l / 2, v + h * 0.6 + 0.03));
  }
};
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
/* le quai : le mur qui descend au sable, avec quelques longues pierres ; et, dessus, la bande où l'on marche, qui se voit à peine */
function peindreLeQuai(d, t) {
  for (const L of MORCEAUX) {
    const face = L.flatMap(u => [u, quai(u)]),
      fond = L.toReversed().flatMap(u => d.a(RUE, u, quai(u)));
    d.p(QUAI, [...face, L.at(-1), -14, L[0], -14]);
    d.p(PAVE, [...face, ...fond]);
    /* le nez du quai prend la lune */
    d.p('#c4b0b8', [...face, ...L.toReversed().flatMap(u => [u, quai(u) - 0.09])]);
  }
  const plein = (a, b) => b < TROU[0] || a > TROU[1];
  for (let i = 0; i < 60; i++) {
    const x = -13 + 72 * hasard(i, 3),
      y = -0.9 - 0.62 * Math.floor(1 + 7 * hasard(i, 4)),
      l = 0.8 + 1.4 * hasard(i, 5);
    if (plein(x, x + l) && d.voit(x, x + l)) d.p('#93809c', boite(x, y, x + l, y + 0.5), 0.45);
  }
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
      de: X + RUELLES[0][1] + 0.4,
      a: X + RUELLES[1][2] - 0.6,
      passages: RUELLES.map(([, a, b]) => [X + a, X + b]),
    },
    mur: 1,
    assise: 0.27,
    vh: [262, 214],
    choses: plans => {
      const vitres = [];
      return [
        la(PLAN + 44, peindreAuLoin),
        la(PLAN + 24, peindrePlusPres),
        la(PLAN + 11, peindreEnFace),
        la(FOND + 0.05, peindreLesMarches),
        la(PLAN + 3.4, peindreLesArches),
        la(RUE, peindreLesFacades(vitres)),
        la(RUE, peindreSonOmbre(plans, vitres), { rang: RUE - 0.05 }),
        la(RUE - 0.1, peindreLaRue),
        /* il passe devant les façades, et sous ses pieds */
        la(BORD, peindreLeQuai, { rang: PLAN + 0.02 }),
        /* sous le quai, tout près : des bateaux qui attendent. On n'en voit que les mâts. */
        la(
          PLAN - 4,
          d => {
            mat(d, -4, -7, 14, 0.09);
            mat(d, 29, -8, 13, -0.12);
            mat(d, 47, -9, 15, 0.1);
          },
          { nuit: 0.5 },
        ),
      ];
    },
  });
};
export const VILLES = STYLES.map(ville);
