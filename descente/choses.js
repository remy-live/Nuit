/* ═════════════ LA DESCENTE, OÙ SONT LES CHOSES ═════════════ sur la carte (monde/plan.js) : le niveau les pose, le décor les peint. */
import { LAGUNE, sable, surLEpave } from '../monde/plan.js';

/* l'épave, dans ses mesures à elle : la voile, la coque, le rouf */
export const VOILE = [0.9, -16.2, 7.4, -6, 0.9, -4.6];
export const COQUE = [-9, -2.6, 9.4, -3.4, 7, 1.2, 4, 2.6, -5, 2.6, -7.6, 0.8];
export const ROUF = [4.9, -3.1, 5, -4.7, 8, -4.8, 8.1, -3.2];
const poupe = surLEpave([9.4, -3.4]);
export const ECHELLES = [
  { x: 597, y0: 286, y1: 396, s: -1 }, // l'échelle d'amarrage ; son bas a été arraché
  { x: 813, y0: 1119, y1: 1285, s: -1 }, // un filet de pêche, resté accroché à la corniche
  { x: poupe[0] + 3, y0: poupe[1], y1: sable(poupe[0] + 3) - 60, s: -1 }, // celle de corde, à la poupe
];
/* deux fanaux de bateau brûlent encore : à l'entrée de la grotte, et à la poupe de l'épave */
export const FANAUX = [
  [574, 598],
  [poupe[0] - 16, poupe[1] - 22],
];
export const EAU = [
  [442, 664, 549, 720, 1], // le bassin de la grotte
  [726, 1124, 784, 1130, 1], // la flaque, au bas du toboggan
  [1684, LAGUNE, 2070, 2330, 1], // ce qui reste de la mer
];
export const RIVAGE = 1676;
export const MAT = { y: 1196, x0: 748, x1: 962, a: 880, b: 944 }; // le mât coincé en travers du vide ; ses deux poulies
