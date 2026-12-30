/* ═════════════ LA DESCENTE, OÙ SONT LES CHOSES ═════════════ sur la carte (monde/plan.js) : le niveau les pose, le décor les peint. */
import { CHENAL, LAGUNE, MARE, MARE_AUX_ALGUES, RECIF, ROCHERS, sable, solDuFond, surLEpave } from '../monde/plan.js';
import * as HAUT from '../remontee/choses.js';

/* l'épave, dans ses mesures à elle : la voile, la coque, le rouf */
export const VOILE = [0.9, -16.2, 7.4, -6, 0.9, -4.6];
export const COQUE = [-9, -2.6, 9.4, -3.4, 7, 1.2, 4, 2.6, -5, 2.6, -7.6, 0.8];
export const ROUF = [4.9, -3.1, 5, -4.7, 8, -4.8, 8.1, -3.2];
const poupe = surLEpave([9.4, -3.4]);
export const ECHELLES = [
  { x: 636, y0: 291, y1: 400, s: -1 }, // l'échelle d'amarrage ; son bas a été arraché
  { x: 735, y0: 1091, y1: 1345, s: -1 }, // un filet de pêche, resté accroché à la lèvre
  { x: poupe[0] + 3, y0: poupe[1], y1: sable(poupe[0] + 3) - 60, s: -1 }, // celle de corde, à la poupe
  { x: CHENAL.x0 + 8, y0: CHENAL.rive, y1: CHENAL.y + 26, s: -1 }, // un filet encore, au bord du chenal : on en ressort toujours de ce côté
];
/* des fanaux de bateau brûlent encore : à l'entrée de la grotte, à la poupe de l'épave, sur les rochers, et au bout du chemin */
export const BOUT = 4470;
export const FANAUX = [[574, 598], [poupe[0] - 16, poupe[1] - 22], ...[...ROCHERS, BOUT].map(x => [x + 4, solDuFond(x) - 30])];
export const EAU = [
  [442, 664, 549, 720, 1], // le bassin de la grotte
  [620, 1097, 692, 1103, 1], // la flaque, au bas du toboggan
  [1684, LAGUNE, 2070, 2330, 1], // ce qui reste de la mer
  ...[MARE, MARE_AUX_ALGUES].map(q => [q.x0 - 6, q.y, q.x1 + 6, q.fond + 6, 1]),
  [CHENAL.x0 - 6, CHENAL.y, CHENAL.x1 + 6, CHENAL.fond + 8, 1],
  ...HAUT.EAU,
];
/* de l'autre côté du chenal, un mât planté dans le sable : un fanal y est hissé. Sa drisse passe sur la poulie, traverse l'eau, et vient s'amarrer à un pieu de notre rive. */
export const DRISSE = {
  pieu: CHENAL.x0 - 18,
  noeud: CHENAL.rive - 20,
  x: CHENAL.x1 + 112,
  r: 6,
  haut: CHENAL.rive - 124,
  fanal: CHENAL.rive - 90,
};
/* l'algue géante, au pied du récif : couchée dans le noir ; la lumière la dresse jusqu'en haut */
export const GEANTE = { x: RECIF.x - 9, bas: solDuFond(RECIF.x - 9), haut: RECIF.haut, s: 1 };
/* les premières vagues : les petites dorment sur le sable et dans les algues ; les quatre grandes tournent sous le fanal, et voient de loin */
export const VAGUES = [
  ...[2726, 2796, 3186, 3226].map(x => ({ x, w: 26, h: 21 })),
  ...[-75, -25, 25, 75].map(d => ({ x: DRISSE.x + d, w: 46, h: 35, porte: 400 })),
].map(q => ({ k: 'ondee', y: solDuFond(q.x), ...q }));
export const MAT = { y: 1300, x0: 556, x1: 855, a: 775, b: 835 }; // le mât coincé sous le menton, en travers du vide ; ses deux poulies
/* le chemin, de repère en repère : [son nom, où]. On peut y entrer (zone/etapes.js) ; et quand on recommence, c'est au dernier qu'elle a passé. */
export const REPERES = [
  ['L’échelle et le canot', 570, 281],
  ['La grotte', 590, 626],
  ['Le toboggan', 412, 612],
  ['Le contrepoids', 710, 1090],
  ['L’épaule', 700, 1507],
  ['La voile', 1118, 1570],
  ['La poupe', 1552, 1873],
  ['Le fond de la mer', 1600, 2184],
  ['Le banc de sable', 2400, 2096],
  ['Les algues', 2962, 2036],
  ['Le chenal', 3540, 2190],
  ['Le dernier fanal', 4250, 2213],
  ...HAUT.REPERES,
];
