/* ═════════════ SOUS LA VILLE, OÙ SONT LES CHOSES ═════════════
   La même carte que le quartier, dans les mêmes mesures : en mètres, depuis son origine, y vers le haut. Le bout du quai est à sa place, et la grotte est juste dessous.
   Deux masses de roche, coupées comme on coupe un gâteau : l'une fait le côté gauche et le fond, l'autre la voûte. Entre les deux, le vide, et un bloc. */
import { QUAI } from '../quartier/plan.js';

const entre = (a, b, k) => a + (b - a) * k;
export const LARGE = [30, 126], // ce qu'il y a de monde, d'un côté à l'autre
  FOND = -17,
  EAU = -8, // le lac
  EPAIS = 1.05, // les pavés du quai et leur lit de pierre
  TROU = [46.2, 48.4]; // la dalle qui cède
/* ── LA GALERIE ── un usage de l'eau par salle, du plus simple au plus fort. Dans les trois, la même loi : l'eau va à la lumière.
   1. ON L'ÉCARTE : la galerie descend dans un creux noyé. À la nage, la flamme s'éteint. Le creux communique par le fond avec une vasque, plus haut : une lampe pend au-dessus. Allumée, elle y tient toute l'eau, et l'on passe à pied sec.
      eau : là où elle dort ; bouche : le haut du boyau qui va de l'une à l'autre. Il reste plein : c'est par là qu'elle est tirée. */
export const NOYE = {
    eau: -7.5,
    fond: -10.7,
    bouche: -9.6,
    vasque: { de: 59.9, a: 63.3, bord: -5.1 },
    creux: { de: 66.3, a: 70.9, bord: -7, sol: -9.2, grille: 67.3 },
    lampe: [61.9, -3.75],
    porte: 200,
  },
  PASSERELLE = { de: NOYE.vasque.de - 0.3, a: NOYE.vasque.a + 0.3, y: -5, e: 0.1 },
  GRILLE = { de: NOYE.creux.de, a: NOYE.creux.grille + 0.1, y: NOYE.creux.sol, e: 0.1 },
  /* 2. L'EAU MONTE : un puits, et un plateau qui flotte tout en bas ; le plafond est trop bas pour y sauter. Une lampe pend au-dessus. Allumée, elle tire l'eau du réservoir qui est sous le sol, et le plateau vient jusqu'à elle. */
  PUITS = {
    de: 76.4,
    a: 79.4,
    bord: -9,
    haut: -6.9,
    eau: -11.4,
    fond: -13.9,
    lampe: [77.05, -7.65],
    porte: 150,
    plafond: -7.15,
    avance: 77.6,
  },
  RESERVE = { de: 66.8, a: 73.4, plafond: -11, bouche: -12.6 },
  PLATEAU = { x: 77.86, l: 2.8, h: 0.5 }, // il coulisse entre l'échelle et un rail : toujours de niveau, et rien ne passe à côté
  /* 3. L'EAU SE BALANCE : la rive est haute, l'eau reste dans son bassin. La herse est sur le mur, on n'en approche pas. Une lanterne pend au bout d'une longue corde ; un ponton mène jusqu'à elle. Quand elle ne bouge pas, l'eau se bombe à peine ; balancée, elle l'emmène ; assez loin, elle la fait passer. */
  BALANCE = {
    ...{ de: 81.6, a: 86.6, b: 87.2, mur: -6.78, y: -7.18, fond: -8.7, source: [82.2, -8.2], debit: 4 },
    /* derrière le mur, l'eau tombe sur une roue, qui lève la herse tant qu'elle tourne, et s'en va par une grille */
    roue: { x: 88.15, y: -7.65, r: 0.8, tire: 0.36 },
    fosse: { de: 87.2, a: 89.5, fond: -9 },
  },
  CORDE = { x: 84.7, haut: -0.72, bas: -5.5 },
  PONTON = { de: 81.3, a: 84.3, y: -6.55, e: 0.16 },
  HERSE = { x: 86.72, bas: -6.56, haut: -4.5 }, // elle est sur le mur : l'eau passe, pas elle
  /* 4. LE GRAND PUITS : il monte jusque sous la ville. Un plateau y flotte ; dans les parois, trois niches, et une lampe à côté de chacune, sur le mur du fond. Du plateau, elle se hisse dans une niche ; la lampe allumée, l'eau monte jusqu'à elle, et le plateau avec. Celle d'en dessous se noie. La dernière est basse : du plateau, la trappe reste hors de portée.
     niches : [de quel côté, son sol, à quelle hauteur est sa lampe]. L'eau vient d'un lac, à côté, par un conduit grillagé : il baisse d'autant. */
  GRAND = {
    de: 97.6,
    a: 103,
    bord: -7.05,
    eau: -7.5,
    fond: -11.4,
    niches: [
      [1, -5.35, 1.3],
      [-1, -2.45, 1.3],
      [1, 0.45, 0.45],
    ],
    haute: 2.1,
    creuse: 1.7,
    sous: 0.75, // de combien l'eau s'arrête sous une lampe
    lac: { de: 107, a: 121, plafond: -5.2, fond: -13.5 },
    conduit: [-11.3, -10.5],
    trappe: { de: 99.5, a: 101.1, y: QUAI + 0.1, e: 0.18 },
    /* la porte de la galerie : elle s'ouvre vers le puits, et l'eau qui monte la plaque sur son cadre */
    porte: { x: 97.3, haut: -5.3 },
  },
  PLATEAU_HAUT = { x: 100.3, l: 5.2, h: 0.5 };
/* devant la porte du grand puits, une lampe déjà allumée : quelqu'un est passé là. Elle y reprend du feu, si le bassin lui a pris le sien. */
export const VEILLEUSE = [94.2, -4.85];
/* où est la lampe d'une niche : tout à côté, sur le mur du fond ; le plateau passe devant */
export const lampeDeNiche = ([cote, y, h]) => [cote < 0 ? GRAND.de + 0.75 : GRAND.a - 0.75, y + h];
/* une niche, dans la paroi de gauche ou de droite : son contour, en montant */
export const niche = ([cote, y]) => {
  const x = cote < 0 ? GRAND.de : GRAND.a,
    fond = x + cote * GRAND.creuse;
  return [x, y, fond, y, fond + cote * 0.15, y + GRAND.haute * 0.6, fond - cote * 0.35, y + GRAND.haute, x, y + GRAND.haute];
};
/* depuis le bord gauche du trou : la voûte qui descend, le fond du lac, la rive, puis la galerie */
export const GAUCHE = [
  ...[TROU[0], QUAI, TROU[0], QUAI - EPAIS, 45.6, 2.2, 45.1, 0.9, 44.6, -0.9, 43.2, -1.5, 41, -1.8, 39.1, -2.7, 37.4, -4.4],
  ...[36.4, -6.6, 36.5, -9, 37.6, -11.2, 40, -12.1, 44, -12.5, 48, -12.3, 50.4, -11.5, 51.8, -9.8, 52.5, -8.4, 53.4, -7.6],
  /* la rive, trois marches, et la vasque ; par le fond, jusqu'au creux ; et l'on remonte de l'autre côté */
  ...[55, -7.25, 57.4, -7.1, 58.1, -7.05, 58.15, -6.4, 58.7, -6.4, 58.75, -5.75, 59.3, -5.75, 59.35, NOYE.vasque.bord],
  ...[
    NOYE.vasque.de,
    NOYE.vasque.bord,
    NOYE.vasque.de,
    NOYE.fond,
    NOYE.creux.grille,
    NOYE.fond,
    NOYE.creux.grille,
    NOYE.creux.sol,
  ],
  ...[69.5, NOYE.creux.sol + 0.2, 69.55, -8.4, 70.2, -8.4, 70.25, -7.7, NOYE.creux.a, -7.7, NOYE.creux.a + 0.05, -7.05],
  /* les marches, le bord du puits ; puis le puits, et le réservoir qui le nourrit par le fond */
  ...[71.6, -7.05, 71.65, -8, 72.35, -8, 72.4, PUITS.bord, PUITS.de, PUITS.bord, PUITS.de, RESERVE.bouche],
  ...[RESERVE.a, RESERVE.bouche, RESERVE.a - 0.2, RESERVE.plafond - 0.2, RESERVE.de + 0.6, RESERVE.plafond, RESERVE.de, -12.4],
  ...[RESERVE.de + 0.4, PUITS.fond, PUITS.a - 0.1, PUITS.fond, PUITS.a, PUITS.haut, PUITS.a + 0.8, -6.75],
  ...[BALANCE.de, -6.7, BALANCE.de + 0.2, -8.6, BALANCE.a - 0.2, -8.6, BALANCE.a, BALANCE.mur, BALANCE.b, BALANCE.mur],
  ...[BALANCE.b + 0.1, -9, 89.4, -9, 89.5, -7.05, 93.5, -7.05, GRAND.de, GRAND.bord],
  /* le grand puits, le lac (le conduit qui les joint n'est qu'un trait : rien n'y passe que l'eau) ; puis la paroi de droite, jusqu'à la trappe */
  ...[GRAND.de, GRAND.fond, GRAND.a, GRAND.fond, GRAND.lac.de, GRAND.fond, GRAND.lac.de, GRAND.lac.fond],
  ...[GRAND.lac.a - 0.8, GRAND.lac.fond, GRAND.lac.a, -11.4, GRAND.lac.a - 0.4, -7.6, GRAND.lac.a - 1.6, -5.9],
  ...[116.4, GRAND.lac.plafond + 0.5, 112.8, GRAND.lac.plafond, 109.4, GRAND.lac.plafond + 0.3, 107.6, -6.2, GRAND.lac.de, -7.8],
  ...[GRAND.lac.de, GRAND.fond, GRAND.a, GRAND.fond],
  ...GRAND.niches.filter(q => q[0] > 0).flatMap(niche),
  ...[GRAND.a, 2.75, 102, 3.05, GRAND.trappe.a, 3.2, GRAND.trappe.a, GRAND.trappe.y],
];
/* entre la vasque et le creux : un bloc, sous lequel passe le boyau */
export const BLOC = [
  ...[NOYE.vasque.a, NOYE.vasque.bord, 64.1, NOYE.vasque.bord, 64.15, -5.75, 64.6, -5.75, 64.65, -6.4, 65.1, -6.4],
  ...[65.15, NOYE.creux.bord, NOYE.creux.de, NOYE.creux.bord, NOYE.creux.de, NOYE.bouche, NOYE.vasque.a, NOYE.bouche],
];
/* depuis le bord droit du trou : la voûte, jusqu'au bout de la galerie */
export const VOUTE = [
  ...[TROU[1], QUAI, TROU[1], QUAI - EPAIS, 49, 2.3, 51, 2.1, 53.5, 1.6, 56, 1.4, 58.6, 0.2, 61.4, -0.7, 63.6, -1.7, 65.2, -2.7],
  /* au-dessus du creux, elle est trop basse pour y sauter */
  ...[65.5, -5.15, 68.2, -5.2, 68.6, -4.1, 70.6, -4.6, 72.9, -5.5, 73.2, PUITS.plafond, PUITS.avance, PUITS.plafond, 77.8, -3.6],
  ...[78.8, -2.6, 79.8, -1.8, 81.4, -1, 84, -0.6, 86.3, -1, 86.6, -4.4, 87.4, -4.4, 87.7, -1.9, 90, -2.3, 92.2, -3.1],
  ...[94.4, -3.7, 96, -4.6, 96.9, GRAND.porte.haut],
  /* la paroi de gauche du grand puits, jusqu'à la trappe */
  ...[GRAND.de, GRAND.porte.haut],
  ...GRAND.niches.filter(q => q[0] < 0).flatMap(niche),
  ...[GRAND.de, 2.75, 98.6, 3.05, GRAND.trappe.de, 3.2, GRAND.trappe.de, GRAND.trappe.y],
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
export const paires = L => Array.from({ length: L.length / 2 }, (_, i) => [L[i * 2], L[i * 2 + 1]]);
/* le vide : ce qu'il y a entre les deux masses, le trou et la trappe compris */
export const VIDE = [...GAUCHE, ...paires(VOUTE).reverse().flat()];
/* les masses de roche, telles qu'on les peint : elles commencent sous le lit des pavés ; au-dessus, c'est encore la rue */
export const SOUS = QUAI - EPAIS + 0.1;
export const MASSES = [
  [
    ...[...paires(GAUCHE).slice(1, -1).flat(), GRAND.trappe.a, SOUS, LARGE[1] + 40, SOUS, LARGE[1] + 40, FOND - 20],
    ...[LARGE[0] - 40, FOND - 20, LARGE[0] - 40, -1.1, 45.2, -1.1, 45.2, SOUS],
  ],
  BLOC,
  [...paires(VOUTE).slice(1, -1).flat(), GRAND.trappe.de, SOUS],
];
