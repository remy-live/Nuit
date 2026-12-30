/* ═════════════ LE QUARTIER, OÙ SONT LES CHOSES ═════════════ (maquette)
   Trois rues, l'une derrière l'autre, chacune un étage plus haut : le quai, la rue du milieu, la rue haute. Le premier étage de l'une est au niveau du sol de la suivante : un échafaudage y mène de plain-pied, comme un escalier.
   Tout est en mètres, compté depuis l'origine de la ville ; y vers le haut. */
import { PLAN } from '../monde/plan.js';
import { GIRON, MARCHES, PIED, RUE_A_RUE } from '../decors/passages.js';

export const X = 404, // où est ce quartier, sur la carte
  Y = 14,
  ETAGE = 3.1; // d'une rue à la suivante
const bloc = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1],
  marches = [PIED, MARCHES, GIRON],
  HAUT = 17, // le ciel
  MUR = 4.4, // un mur qu'on ne passe pas, même debout sur une caisse
  BAS = -2.2;
export const PLANCHE = 0.26; // l'épaisseur d'un plancher d'échafaudage
/* la rue du quai : le trou où le pavé s'est effondré, l'échafaudage, la cour, le bout du quai */
const TROU = { x0: 8.6, x1: 10.72, fond: -0.76 },
  FIN = { x: 43, y: 1.9 }; // une marche trop haute pour ses jambes, pas pour ses mains
/* sol : ses morceaux [de, à, hauteur] ; murs : ce qui barre la rue, qu'on voit en coupe ; planchers : [de, à, hauteur] ; toits : des auvents, au sec dessous ;
   feux : [x, hauteur du sol, allumé] ; caisses : [x, sol, large, haut] ; rideau : là où une gouttière percée verse, [x, sol, d'où elle tombe] ; bout : jusqu'où va la rue */
export const RUES = [
  {
    z: PLAN,
    y: 0,
    bout: [-0.4, 47.4],
    sol: [
      [-14, TROU.x0, 0],
      [TROU.x1, FIN.x, 0],
      [FIN.x, 62, FIN.y],
    ],
    trou: TROU,
    murs: [bloc(-3, 0, -0.4, MUR), bloc(23.6, 0, 24.3, ETAGE), bloc(35.2, 0, 36, MUR), bloc(47.4, FIN.y, 50, FIN.y + MUR)],
    planchers: [[12.4, 23.6, ETAGE]],
    toits: [bloc(-0.4, 3.3, 3.1, 3.56), bloc(43.8, 5.3, 47.4, 5.56)],
    feux: [
      [1.2, 0, 1],
      [25.1, 0, 1],
      [45.2, FIN.y, 0],
    ],
    caisses: [
      [7.2, 0, 1.84, 0.74],
      [3.6, 0, 1.28, 1.2],
    ],
    rideau: [18.3, ETAGE, 9.2],
  },
  {
    z: PLAN + RUE_A_RUE,
    y: ETAGE,
    bout: [12.3, 40.6],
    sol: [[-14, 62, ETAGE]],
    murs: [
      bloc(11.6, ETAGE, 12.3, ETAGE + MUR),
      bloc(23.3, ETAGE, 23.9, ETAGE + MUR),
      bloc(30, ETAGE, 30.7, 2 * ETAGE + MUR),
      bloc(35.3, ETAGE + 2.3, 35.9, ETAGE + 5.4),
      bloc(40.6, ETAGE, 41.3, ETAGE + MUR),
    ],
    planchers: [[27.5, 30, 2 * ETAGE]],
    toits: [],
    feux: [],
    caisses: [[25.6, ETAGE, 1.28, 1.2]],
    /* la herse : le levier est dans la rue haute */
    herse: { x: 35.6, y0: ETAGE, y1: ETAGE + 2.3 },
  },
  {
    z: PLAN + 2 * RUE_A_RUE,
    y: 2 * ETAGE,
    bout: [22, 41],
    sol: [[-14, 62, 2 * ETAGE]],
    murs: [bloc(21.3, 2 * ETAGE, 22, 2 * ETAGE + MUR), bloc(41, 2 * ETAGE, 41.7, 2 * ETAGE + MUR)],
    planchers: [],
    toits: [],
    feux: [[24, 2 * ETAGE, 0]],
    caisses: [],
    rideau: [33, 2 * ETAGE, 15.4],
    levier: 37.6,
  },
];
/* rue : celle de devant ; sols : devant, derrière */
export const PASSAGES = [
  { rue: 0, de: 13.6, a: 16.2, sols: [ETAGE, ETAGE] }, // de l'échafaudage à la rue du milieu : elle contourne le rideau d'eau
  { rue: 0, de: 20.3, a: 22.9, sols: [ETAGE, ETAGE] },
  { rue: 0, de: 26.4, a: 29, sols: [0, ETAGE], marches }, // les deux escaliers de la cour
  { rue: 0, de: 31.4, a: 34, sols: [0, ETAGE], marches },
  { rue: 1, de: 27.5, a: 29.9, sols: [2 * ETAGE, 2 * ETAGE] }, // du plancher de la rue du milieu à la rue haute
  { rue: 0, de: 37.4, a: 40, sols: [0, ETAGE], marches }, // derrière la herse, le bout du quai
];
/* où l'on peut commencer : [x, sol, rue] */
export const DEPARTS = { quai: [5.1, 0, 0], cour: [25.8, 0, 0], haute: [28.6, 2 * ETAGE, 2] };
export { HAUT, BAS };
