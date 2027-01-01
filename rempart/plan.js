/* ═════════════ LE BOUT DE LA VILLE, OÙ SONT LES CHOSES ═════════════
   La même carte que le quartier et la grotte : en mètres, depuis leur origine, y vers le haut. La trappe du grand puits s'ouvre dans la rue ; la rue finit au bord du vide ; une potence y tient une corde. */
import { BALANCE, CORDE as SUSPENDUE, EAU, GRAND, NOYE, PUITS as PREMIER, RESERVE, VEILLEUSE, niche } from '../grotte/plan.js';
import { FALAISE, QUAI } from '../quartier/plan.js';

export const SOL = QUAI + 0.1,
  LARGE = [90, 142],
  FOND = -50,
  /* le haut du grand puits. y : où est le plateau quand on arrive ; haut : jusqu'où il monte, la voûte se resserre ; tirant : de combien il dépasse de l'eau ; repos : où l'eau dormait */
  PUITS = { ...GRAND.trappe, y: 0.5, haut: 2.3, tirant: 0.35, fond: -4.2, repos: GRAND.eau },
  /* la lampe que quelqu'un pose au bord, et laisse là */
  LAMPE = [GRAND.trappe.a + 1.15, SOL + 0.14],
  POTENCE = { x: 122.4, haut: 8.1, bras: 127.3 },
  CORDE = { x: 127, haut: 7.8, bas: -47 },
  /* passé là, sur la corde, on recule */
  BOUT = -4.5;
/* du bord gauche de la trappe à son bord droit : la chambre du haut, le puits, et la dernière niche */
export const CHAMBRE = [
  ...[PUITS.de, SOL, PUITS.de, 3.2, 98.6, 3.05, GRAND.de, 2.75, GRAND.de, PUITS.fond, GRAND.a, PUITS.fond],
  ...niche(GRAND.niches[2]),
  ...[GRAND.a, 2.75, 102, 3.05, PUITS.a, 3.2, PUITS.a, SOL],
];
/* la paroi, du bord de la rue à la nuit */
export const PAROI = [
  ...[FALAISE, SOL, FALAISE, 1.4, 124.8, -0.6, 125.1, -3, 124.6, -6.2, 125, -9.8, 124.5, -13.4, 124.9, -18, 124, -23],
  ...[124.6, -28.5, 123.6, -34, 124.1, -40, 122.9, -47, 123.5, -62, 121.7, -110],
];
/* sous la ville, ce qu'elle a laissé derrière elle. eaux : [de, à, en haut, au fond] ; feux : [x, y] */
export const LAISSEE = {
  eaux: [
    [30, 54, EAU, -14],
    [NOYE.vasque.de - 1, NOYE.vasque.a, NOYE.lampe[1] - 1.1, -12],
    [RESERVE.de - 6, RESERVE.a + 0.4, RESERVE.plafond - 1.4, -15],
    [PREMIER.de - 3, PREMIER.a, PREMIER.lampe[1] - 1.6, -15],
    [BALANCE.de - 0.6, BALANCE.b - 0.2, BALANCE.y, BALANCE.fond - 0.4],
    [GRAND.de - 2.2, GRAND.a + 2.2, 0.2, GRAND.fond - 0.4],
    [GRAND.de, GRAND.a, PUITS.haut - PUITS.tirant, 0],
    [GRAND.lac.de - 0.4, GRAND.lac.a + 0.4, -12.7, GRAND.lac.fond - 0.4],
  ],
  feux: [NOYE.lampe, PREMIER.lampe, [SUSPENDUE.x, SUSPENDUE.bas], VEILLEUSE],
};
