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
export const GUEULE = 0.7; // la gouttière percée : la moitié de sa gueule, là où elle verse
export const PLANCHE = 0.26; // l'épaisseur d'un plancher d'échafaudage
/* la rue du quai : le trou où le pavé s'est effondré, l'échafaudage, la cour, le bout du quai */
/* la citerne : une margelle, un bassin, et le haut du quai derrière, hors d'atteinte. La bonde, au fond, laisse filer plus d'eau que la pluie n'en apporte ; mais la pluie va à la lumière. Pleine, elle déborde par un trop-plein percé dans la margelle : l'eau n'en atteint jamais le bord, et ce qui flotte n'en sort pas. */
export const CITERNE = {
  bord: 41,
  x0: 42.2,
  x1: 45.2,
  y: 1.9,
  trop: [1.36, 1.6],
  bonde: [43, 43.383],
  fond: -0.3,
  fuite: 32,
  recolte: 8,
};
export const QUAI = 3.75, // le haut du quai
  FALAISE = 124.5; // là où la ville s'arrête, au bord du vide
/* tout au bout, de l'eau sort du mur, on ne sait d'où, court sur les pavés et se perd dans une fente. Dessous, c'est creux (grotte/). */
export const FENTE = { x: 47.15, l: 0.16, y: QUAI - 0.5, debit: 26 },
  SOURCE = { x: 51, y: QUAI + 0.55, debit: 0.16 };
/* sol : ses morceaux [de, à, hauteur, un trou ? (2 : sous une grille, on ne le voit pas), hauteur au bout s'il penche], bout à bout ; murs : ce qui barre la rue, qu'on voit en coupe ; planchers : [de, à, hauteur] ; toits : des auvents, au sec dessous ;
   feux : [x, hauteur du sol, allumé, ce qu'il a de particulier] ; caisses : [x, sol, large, haut, densité] ; rideau : là où une gouttière percée verse, [x, sol, d'où elle tombe] ; bout : jusqu'où va la rue */
export const RUES = [
  {
    z: PLAN,
    y: 0,
    bout: [-0.4, 51],
    sol: [
      [-14, 8.6, 0],
      [8.6, 10.72, -0.76, 1],
      [10.72, CITERNE.bonde[0], 0],
      [...CITERNE.bonde, CITERNE.fond, 2],
      [CITERNE.bonde[1], CITERNE.x1, 0],
      [CITERNE.x1, FENTE.x + 0.2, QUAI],
      [FENTE.x + 0.2, SOURCE.x, QUAI, 0, QUAI + 0.1], // le pavé penche : l'eau du mur va à la fente
      [SOURCE.x, FALAISE, QUAI + 0.1],
    ],
    murs: [bloc(-3, 0, -0.4, MUR), bloc(23.6, 0, 24.3, ETAGE), bloc(35.2, 0, 36, MUR), bloc(51, QUAI, 54, QUAI + MUR)],
    /* la margelle, de part et d'autre du trop-plein */
    margelle: [bloc(CITERNE.bord, 0, CITERNE.x0, CITERNE.trop[0]), bloc(CITERNE.bord, CITERNE.trop[1], CITERNE.x0, CITERNE.y)],
    fente: FENTE,
    planchers: [[12.4, 23.6, ETAGE]],
    toits: [bloc(-0.4, 3.3, 3.1, 3.56), bloc(47.4, QUAI + 3.3, 51, QUAI + 3.56)],
    feux: [
      [1.2, 0, 1],
      [25.1, 0, 1],
      [43.1, CITERNE.y + 0.82, 0, 'potence'],
      [48.8, QUAI, 0, 'fin'],
    ],
    caisses: [
      [7.2, 0, 1.84, 0.74],
      [3.6, 0, 1.28, 1.2],
      [44.4, 0, 1.6, 0.6, 0.45],
    ],
    rideau: [18.3, ETAGE, 9.2],
  },
  {
    z: PLAN + RUE_A_RUE,
    y: ETAGE,
    bout: [12.3, 40.6],
    sol: [[-14, 66, ETAGE]],
    murs: [
      bloc(11.6, ETAGE, 12.3, ETAGE + MUR),
      bloc(23.3, ETAGE, 23.9, ETAGE + MUR),
      bloc(30, ETAGE, 30.7, 2 * ETAGE + MUR),
      bloc(40.6, ETAGE, 41.3, ETAGE + MUR),
    ],
    planchers: [[27.5, 30, 2 * ETAGE]],
    toits: [],
    feux: [],
    caisses: [[25.6, ETAGE, 1.28, 1.2]],
    /* une herse ferme l'escalier, de tel pied à tel autre ; haute de tant, elle monte d'autant dans son cadre. Son levier est dans la rue haute. */
    herse: { de: 37.4, a: 40, haut: 2.1 },
  },
  {
    z: PLAN + 2 * RUE_A_RUE,
    y: 2 * ETAGE,
    bout: [22, 41],
    sol: [[-14, 66, 2 * ETAGE]],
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
  { rue: 0, de: 37.4, a: 40, sols: [0, ETAGE], marches, herse: 1 }, // le bout du quai
];
/* où l'on peut commencer : [x, sol, rue] */
export const DEPARTS = {
  quai: [5.1, 0, 0],
  cour: [25.8, 0, 0],
  haute: [28.6, 2 * ETAGE, 2],
  citerne: [38.7, 0, 0],
  filet: [45.8, QUAI, 0],
};
export { HAUT, BAS };
