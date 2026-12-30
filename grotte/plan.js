/* ═════════════ SOUS LA VILLE, OÙ SONT LES CHOSES ═════════════
   La même carte que le quartier, dans les mêmes mesures : en mètres, depuis son origine, y vers le haut. Le bout du quai est à sa place, et la grotte est juste dessous.
   Deux masses de roche, coupées comme on coupe un gâteau : l'une fait le côté gauche et le fond, l'autre la voûte. Entre les deux, le vide. */
import { QUAI } from '../quartier/plan.js';

const entre = (a, b, k) => a + (b - a) * k;
export const LARGE = [30, 102], // ce qu'il y a de monde, d'un côté à l'autre
  FOND = -17,
  EAU = -8, // le lac
  EPAIS = 1.05, // les pavés du quai et leur lit de pierre
  TROU = [46.2, 48.4]; // la dalle qui cède
/* ── un bassin, un mur, une roue ── l'eau sourd de la roche et s'arrête toujours à la même hauteur ; une lumière l'emmène, et la fait passer par-dessus le mur. Elle tombe alors sur la roue, qui lève sa herse tant qu'elle tourne, et s'en va par une grille.
   x : le bord du bassin ; l : sa longueur ; bord : le sol, au bord ; mur : le haut du mur ; y : le niveau de l'eau */
const moulin = (x, l, { bord = -7.05, mur = -6.78, y = -7.18 } = {}) => {
  const [a, b] = [x + l, x + l + 0.6];
  return {
    ...{ de: x, a, b, mur, y, fond: -8.7, source: [x + 0.6, -8.2], debit: 4 },
    roue: { x: b + 0.95, y: -7.65, r: 0.8, tire: 0.36 },
    fosse: { de: b, a: b + 2.3, fond: -9 },
    sol: [x, bord, x + 0.2, -8.6, a - 0.2, -8.6, a, mur, b, mur, b + 0.1, -9, b + 2.2, -9, b + 2.3, -7.05],
  };
};
/* ── LA GALERIE ── un usage de l'eau par salle, du plus simple au plus fort.
   1. L'EAU LA SUIT : une passerelle à claire-voie court au-dessus d'un bassin, jusqu'au mur. L'eau marche avec elle. La herse est plus loin, au bout de la salle. */
export const SUIT = moulin(58.6, 3.8, { bord: -6.9, mur: -6.85, y: -7.03 }),
  PASSERELLE = { de: 58.2, a: 62.5, y: -6.75, e: 0.1 },
  /* 2. L'EAU MONTE : un puits, et un plateau qui flotte tout en bas ; le plafond est trop bas pour y sauter. Une lampe pend au-dessus. Allumée, elle tire l'eau du réservoir qui est sous le sol, et le plateau vient jusqu'à elle. */
  PUITS = {
    de: 76.4,
    a: 79.4,
    bord: -9,
    haut: -6.9,
    eau: -11.4,
    fond: -13.9,
    lampe: [77.05, -7.65],
    porte: 240,
    plafond: -7.15,
    avance: 77.6,
  },
  RESERVE = { de: 66.2, a: 73.4, plafond: -11, bouche: -12.6 },
  PLATEAU = { x: 77.86, l: 2.8, h: 0.5 }, // il coulisse entre l'échelle et un rail : toujours de niveau, et rien ne passe à côté
  /* quelqu'un est passé là : un fanal brûle au bas des marches */
  VEILLEUR = { x: 72.3, y: -9 },
  /* 3. L'EAU SE BALANCE : la rive est haute, l'eau reste dans son bassin. La herse est sur le mur, on n'en approche pas. Une lanterne pend au bout d'une longue corde ; un ponton mène jusqu'à elle. Quand elle ne bouge pas, l'eau se bombe à peine ; balancée, elle l'emmène ; assez loin, elle la fait passer. */
  BALANCE = moulin(81.6, 5, { bord: -6.7 }),
  CORDE = { x: 84.7, haut: -0.72, bas: -5.5 },
  PONTON = { de: 81.3, a: 84.3, y: -6.55, e: 0.16 },
  /* les herses : la première au bout de sa salle, l'autre sur son mur */
  HERSES = [
    { x: 67.8, bas: -6.95, haut: -4.95 },
    { x: 86.72, bas: -6.56, haut: -4.5 },
  ],
  BOUT = 92.4; // passé là, c'est fini
/* depuis le bord gauche du trou : la voûte qui descend, le fond du lac, la rive, puis la galerie */
export const GAUCHE = [
  ...[TROU[0], QUAI, TROU[0], QUAI - EPAIS, 45.6, 2.2, 45.1, 0.9, 44.6, -0.9, 43.2, -1.5, 41, -1.8, 39.1, -2.7, 37.4, -4.4],
  ...[36.4, -6.6, 36.5, -9, 37.6, -11.2, 40, -12.1, 44, -12.5, 48, -12.3, 50.4, -11.5, 51.8, -9.8, 52.5, -8.4, 53.4, -7.6],
  ...[55, -7.25, 57.2, -7.1, 57.9, -6.9],
  ...SUIT.sol,
  /* les marches, le bord du puits ; puis le puits, et le réservoir qui le nourrit par le fond */
  ...[69.4, -7.05, 69.6, -8, 70.8, -8, 71, PUITS.bord, PUITS.de, PUITS.bord, PUITS.de, RESERVE.bouche],
  ...[RESERVE.a, RESERVE.bouche, RESERVE.a - 0.2, RESERVE.plafond - 0.2, RESERVE.de + 0.6, RESERVE.plafond, RESERVE.de, -12.4],
  ...[RESERVE.de + 0.4, PUITS.fond, PUITS.a - 0.1, PUITS.fond, PUITS.a, PUITS.haut, PUITS.a + 0.8, -6.75],
  ...BALANCE.sol,
  ...[93.5, -7.05, 96, -7.1],
];
/* depuis le bord droit du trou : la voûte, jusqu'au bout de la galerie */
export const VOUTE = [
  ...[TROU[1], QUAI, TROU[1], QUAI - EPAIS, 49, 2.3, 51, 2.1, 53.5, 1.6, 56, 1.4, 58.6, 0, 61.4, -1.2, 64.4, -2, 67.2, -2.7],
  ...[67.5, -4.85, 68.2, -4.85, 68.5, -4.1, 70.6, -4.6, 72.9, -5.5, 73.2, PUITS.plafond, PUITS.avance, PUITS.plafond, 77.8, -3.6],
  ...[78.8, -2.6, 79.8, -1.8, 81.4, -1, 84, -0.6, 86.3, -1, 86.6, -4.4, 87.4, -4.4, 87.7, -1.9, 90, -2.3, 92.2, -3.1],
  ...[94.4, -3.9, 95.6, -4.7, 96.1, -5.6, 96, -7.1],
];
/* des corniches, sur la paroi du fond : [de, à, leur dessus, leur épaisseur]. Elles montent en lacet vers le trou. */
export const CORNICHES = [
  [55.2, 57.6, -5.6, 0.6],
  [52.5, 54.7, -3.9, 1.2],
  [54.9, 57.2, -2.1, 1.1],
  [48.1, 54.1, -0.3, 1.4],
];
export const corniche = ([a, b, y, e]) => [
  ...[
    a,
    y,
    b,
    y,
    b - 0.12,
    y - e * 0.45,
    entre(a, b, 0.72),
    y - e * 0.8,
    entre(a, b, 0.42),
    y - e,
    entre(a, b, 0.12),
    y - e * 0.55,
  ],
];
/* la citerne fuit : son eau tombe là, goutte à goutte */
export const GOUTTIERE = [42.6, -1.7];
/* le fanal du quai : son pied tient au bord du trou ; il bascule dedans, et y reste pendu */
export const FANAL = { x: 48.8, y: QUAI };
