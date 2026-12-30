/* ═════════════ SOUS LA VILLE, OÙ SONT LES CHOSES ═════════════
   La même carte que le quartier, dans les mêmes mesures : en mètres, depuis son origine, y vers le haut. Le bout du quai est à sa place, et la grotte est juste dessous.
   Deux masses de roche, coupées comme on coupe un gâteau : l'une fait le côté gauche et le fond, l'autre la voûte. Entre les deux, le vide. */
import { QUAI } from '../quartier/plan.js';

const entre = (a, b, k) => a + (b - a) * k;
export const LARGE = [30, 82], // ce qu'il y a de monde, d'un côté à l'autre
  FOND = -17,
  EAU = -8, // le lac
  EPAIS = 1.05, // les pavés du quai et leur lit de pierre
  TROU = [46.2, 48.4]; // la dalle qui cède
/* depuis le bord gauche du trou : la voûte qui descend, le fond du lac, la rive, puis la galerie */
export const GAUCHE = [
  ...[TROU[0], QUAI, TROU[0], QUAI - EPAIS, 45.6, 2.2, 45.1, 0.9, 44.6, -0.9, 43.2, -1.5, 41, -1.8, 39.1, -2.7, 37.4, -4.4],
  ...[36.4, -6.6, 36.5, -9, 37.6, -11.2, 40, -12.1, 44, -12.5, 48, -12.3, 50.4, -11.5, 51.8, -9.8, 52.5, -8.4, 53.4, -7.6],
  /* la galerie : une marche, puis une fosse pleine d'eau qui barre le chemin */
  ...[55, -7.25, 57.5, -7.15, 61.2, -7.05, 61.5, -5.6, 63.8, -5.5, 64, -7.1, 64.9, -7.1, 65.3, -8.7, 69.6, -8.7, 70, -7.05],
  ...[73.5, -7, 76, -7.1],
];
/* depuis le bord droit du trou : la voûte, jusqu'au bout de la galerie */
export const VOUTE = [
  ...[TROU[1], QUAI, TROU[1], QUAI - EPAIS, 49, 2.3, 51, 2.1, 53.5, 1.6, 56, 1.8, 58.6, 1, 61, -0.1, 64, -0.5, 67, -0.9],
  ...[69.6, -2.1, 72.2, -3.1, 74.4, -3.9, 75.6, -4.7, 76.1, -5.6, 76, -7.1],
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
/* la citerne fuit : son eau tombe là, goutte à goutte ; et là, dans la galerie, sur son chemin */
export const GOUTTIERE = [42.6, -1.7],
  GOUTTES = [59.4, 0.5];
/* la fosse : l'eau qu'elle contient. Au-dessus, une lampe pend à un câble mou, tendu d'un mât à la roche ; elle attend contre le mât. Elle porte juste l'eau de la fosse. */
export const FOSSE = { de: 64.8, a: 70.1, y: -7.25, fond: -8.8 },
  CABLE = { de: [63.4, -2.6], a: [70.8, -2.9], mou: 0.8, pied: -5.5, depart: 64.4, pend: 0.85, porte: 3900 };
export const surLeCable = x => {
  const { de, a, mou } = CABLE,
    u = (x - de[0]) / (a[0] - de[0]);
  return entre(de[1], a[1], u) - mou * 4 * u * (1 - u);
};
/* le fanal du quai : son pied tient au bord du trou ; il bascule dedans, et y reste pendu */
export const FANAL = { x: 48.8, y: QUAI };
