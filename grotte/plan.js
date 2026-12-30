/* ═════════════ SOUS LA VILLE, OÙ SONT LES CHOSES ═════════════
   La même carte que le quartier, dans les mêmes mesures : en mètres, depuis son origine, y vers le haut. Le bout du quai est à sa place, et la grotte est juste dessous.
   Deux masses de roche, coupées comme on coupe un gâteau : l'une fait le côté gauche et le fond, l'autre la voûte. Entre les deux, le vide. */
import { QUAI } from '../quartier/plan.js';

export const LARGE = [30, 78], // ce qu'il y a de monde, d'un côté à l'autre
  FOND = -17,
  EAU = -8, // le lac
  EPAIS = 1.05, // les pavés du quai et leur lit de pierre
  TROU = [46.2, 48.4]; // la dalle qui cède
/* depuis le bord gauche du trou : la voûte qui descend, le fond du lac, la rive, puis la galerie */
export const GAUCHE = [
  ...[TROU[0], QUAI, TROU[0], QUAI - EPAIS, 45.6, 2.2, 45.1, 0.9, 44.6, -0.9, 43.2, -1.5, 41, -1.8, 39.1, -2.7, 37.4, -4.4],
  ...[36.4, -6.6, 36.5, -9, 37.6, -11.2, 40, -12.1, 44, -12.5, 48, -12.3, 50.4, -11.5, 51.8, -9.8, 52.5, -8.4, 53.4, -7.6],
  ...[55, -7.25, 58.5, -7.1, 62, -7.25, 66, -7, 70, -7.05, 72, -7.1],
];
/* depuis le bord droit du trou : la voûte, jusqu'au bout de la galerie */
export const VOUTE = [
  ...[TROU[1], QUAI, TROU[1], QUAI - EPAIS, 49, 2.3, 51, 2.1, 53.5, 1.6, 56, 1.8, 58.6, 0.8, 61, -0.7, 63.5, -1.3, 66, -2.7],
  ...[68.4, -3.4, 70.4, -4, 71.6, -4.7, 72.1, -5.6, 72, -7.1],
];
/* des corniches, sur la paroi du fond : [de, à, leur dessus, leur épaisseur]. Elles montent en lacet vers le trou. */
export const CORNICHES = [
  [55.2, 57.6, -5.6, 1.1],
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
const entre = (a, b, k) => a + (b - a) * k;
/* la citerne fuit : son eau tombe là, goutte à goutte */
export const GOUTTIERE = [42.6, -1.7];
/* le fanal du quai : son pied tient au bord du trou ; il bascule dedans, et y reste pendu */
export const FANAL = { x: 48.8, y: QUAI };
