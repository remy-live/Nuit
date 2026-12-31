/* ═════════════ LE CIMETIÈRE DES BATEAUX, OÙ SONT LES CHOSES ═════════════
   De l'autre côté de la falaise. La mer n'est pas revenue, et tous les bateaux sont restés là. En mètres : u depuis le haut de la falaise, v vers le haut, depuis le sable.
   Une dune descend jusqu'à la poupe du premier. Il est ouvert : on voit dans sa cale, puis dans l'avant.
     la cale     : l'eau va à la lumière, et pousse devant elle ce qui flotte. Un câble traverse, une manivelle le mène : la vague suit la lanterne. Allée doucement, elle porte la petite caisse jusque sur la grosse ; trop vite, elle passe dessous. L'eau partie, la pile reste, et l'on monte.
     les deux puits : ils communiquent par le bas. La lanterne pend à un fil et descend toute seule dans l'un : l'eau y monte, et baisse dans l'autre. Le radeau, en descendant, tire sur sa chaîne et lève une herse. Quand la lanterne arrive en bas, l'eau revient, et la herse retombe.
     le gaillard : de là-haut, un treuil remonte la lanterne. */
import { borne, doux, entre } from '../film/dessin.js';

export const X = 618, // sur la carte du monde
  Y = -76.5,
  LARGE = [-14, 76],
  HAUT = 28,
  FOND = -9;
/* une courbe souple qui passe par des points [u, v] : rend v pour chaque u */
export const souple = P => u => {
  const n = P.length - 1;
  if (u <= P[0][0]) return P[0][1];
  if (u >= P[n][0]) return P[n][1];
  let i = 0;
  while (P[i + 1][0] < u) i++;
  const pente = k => {
      const [a, b] = [P[Math.max(0, k - 1)], P[Math.min(n, k + 1)]];
      return (b[1] - a[1]) / (b[0] - a[0]);
    },
    [[a, p], [b, q]] = [P[i], P[i + 1]],
    h = b - a,
    t = (u - a) / h,
    [t2, t3] = [t * t, t * t * t];
  return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * pente(i) + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * pente(i + 1);
};
/* une courbe, en points */
export const suite = (f, a, b, pas = 0.4) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / pas));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map(u => [u, f(u)]);
};
/* le navire, de la poupe à la proue : son pont, creusé au milieu comme tous les ponts ; son gaillard ; le dessous de sa coque ; son plancher, qui remonte avec l'étrave */
export const POUPE = 14.1,
  PROUE = 53.4,
  pont = souple([
    [13.4, 6.25],
    [18, 5.92],
    [26, 5.62],
    [35, 5.72],
    [42, 6],
    [46.6, 6.4],
    [53, 7.2],
  ]),
  gaillard = souple([
    [42.8, 9.2],
    [45.3, 9.22],
    [49, 9.4],
    [PROUE, 9.95],
  ]),
  quille = souple([
    [13.5, 6.9],
    [13.9, 5.2],
    [14.6, 3.2],
    [15.6, 1.75],
    [17, 0.85],
    [19, 0.42],
    [24, 0.28],
    [34, 0.28],
    [43, 0.4],
    [46, 0.72],
    [48.6, 1.6],
    [50.4, 3],
    [51.8, 5],
    [52.8, 7.4],
    [53.5, 10.6],
  ]),
  fond = souple([
    [17, 1.25],
    [18, 0.86],
    [21, 0.66],
    [26, 0.62],
    [30, 0.78],
    [33, 0.94],
    [36, 0.97],
    [44, 0.96],
    [46.4, 1.28],
    [48, 2.1],
    [49.2, 3.15],
    [50.4, 4.4],
  ]);
/* ce qui le partage : la cale ; la soute aux barriques ; le puits de la lanterne ; la pile entre les deux ; le puits du radeau ; la cloison du gaillard, et ce qu'il y a derrière */
export const CALE = { de: 18, a: 35 },
  PUITS = { de: 37.7, a: 42.7 },
  PILE = { de: 42.7, a: 43.4, bas: 1.55 },
  RADEAU = { de: 43.4, a: 45.6 },
  CLOISON = { de: 45.6, a: 46.1, bas: 3.5 },
  SEUIL = { a: 47.3, v: 2 },
  PALIER = { a: 50, v: 3.6 },
  /* le gaillard avance au-dessus du puits ; il est ouvert derrière la cloison, où passe l'échelle */
  AVANCEE = 42.95,
  TROU = { de: 46.1, a: 47 };
/* ce qu'il y a d'eau dans la cale : elle y a pied, surtout vers l'avant ; et dans les puits */
export const EAU = { cale: 1.62, puits: 3.3 };
/* le câble, d'un mât à l'autre : de combien il pend, la longueur du fil, d'où à où va le crochet */
export const CABLE = { de: [17.1, 11.4], a: [36, 9], fleche: 1.5, pend: 3.82, va: [17.85, 33.7], treuil: 16.75 };
/* le fil : sa poulie, où est le crochet au repos, tout en haut, tout en bas */
export const FIL = { u: 42.1, v: 10.75, noeud: 7.95, haut: 10.1, bas: 4, treuil: 45.35 };
/* sa cargaison, en pixels : elle doit flotter juste. La grosse ne flotte pas */
export const CAISSES = [
  { u: 33.9, cote: 34, d: 1.6, mu: 0.5 },
  { u: 22.6, cote: 26, d: 0.3, mu: 0.3 },
];
/* la dune, de la falaise à la poupe ; puis la plaine, au-delà de la proue */
export const DUNE = [
  [LARGE[0], 9.6],
  [0, 9.5],
  [3.4, 9.3],
  [6.4, 8.55],
  [9, 7.5],
  [11.4, 6.65],
  [13.2, 6.3],
  [POUPE, 6.2],
];
export const PLAINE = [
  [49, 1.86],
  [51, 1.5],
  [53.4, 1.3],
  [57, 1],
  [62, 1.15],
  [68, 0.9],
  [LARGE[1], 1],
];
/* des lampes que quelqu'un a laissées, à la poupe et au pied du grand mât : dans la cale, l'eau peut souffler la sienne */
export const LAISSEES = [
  [15.1, 6.5],
  [36.75, 6.24],
];
/* sa coque (coque.js). La lisse est haute à la poupe, basse au milieu, haute au gaillard ; au-dessus de la cale, les planches sont parties */
const haut = u =>
    entre(
      entre(7.1 + 1.25 * doux(u, 14, 15.4), pont(u) + 0.95, doux(u, 17, 19.4)),
      gaillard(u) + 0.75,
      doux(u, CLOISON.de - 0.8, CLOISON.de + 0.1),
    ),
  large = u => {
    const [loin, forme] = u > 31 ? [22.6, 2.6] : [18.6, 5];
    return 4.7 * Math.pow(borne(1 - Math.pow(Math.abs(u - 31) / loin, forme), 0, 1), 0.7);
  };
export const NEF = {
  debut: 14.2,
  fin: 52.9,
  quille,
  lisse: haut,
  large,
  trous: [
    [10, 19.4, 33.8],
    [9, 20.8, 27.4],
    [9, 29.6, 32.6],
    [8, 22.4, 25.1],
    [10, 14, 15.1],
    [10, 38.8, 41.6],
  ],
  nue: [CALE.de + 0.6, CALE.a - 0.4],
  cloisons: [...[CALE.de, CALE.a, PUITS.de, PILE.a].map(u => [u, pont(u) - 0.1]), [CLOISON.de, gaillard(CLOISON.de) - 0.12]],
  ponts: [
    [pont, 14.6, CALE.de],
    [pont, CALE.a, PILE.a],
    [gaillard, 43.3, 52.4],
  ],
  poupe: [13.75, 15.5, 14.3, pont],
};
