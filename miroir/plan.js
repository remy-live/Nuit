/* ═════════════ LE MIROIR, OÙ SONT LES CHOSES ═════════════
   Une épaisseur de doigt d'eau, à perte de vue. Tout se dit en mètres, depuis l'endroit où elle y entre ; zéro est la surface.
   Dans le reflet, la mer est encore là. À mesure qu'elle marche, l'image se retourne : on passe du côté du reflet. Puis elle se redresse, et il ne reste que les épaves.
   Et tout au bout, dans l'eau, ce n'est plus son reflet : c'est elle, couchée au pied du navire (voile/). Un dernier demi-tour, et elle se réveille. */
import { doux } from '../film/dessin.js';
import { K } from '../monde/plan.js';

export const LARGE = [-240, 480]; // rien ne l'arrête, ni d'un côté ni de l'autre
export const OEIL = 3.3; // à quelle hauteur est l'œil qui la regarde
/* la vue : la hauteur du cadre, et de combien elle regarde devant, en parts de sa largeur */
export const VUE = { haut: 300, devant: 0.12 };
export const FIN = 226; // là, elle s'arrête : sous elle, dans l'eau, elle dort
export const COMPAGNON = { vient: 37, devance: 100, fuit: 152 };
/* ce qui se passe quand elle s'est arrêtée, en secondes : des pas viennent, la lanterne se rallume, ils s'en vont ; l'image se retourne, et le rêve s'efface */
export const EVEIL = { vient: 0.9, allume: 4.2, repart: 5.2, tourne: [5.4, 12.2], efface: [11.4, 13.6], fin: 14.4 };
export const VEILLE = 24; // à tant de mètres d'elle, l'eau commence à montrer ce qui est vrai
/* les deux demi-tours, chacun sur une longue marche */
const TOURS = [
  [50, 96],
  [138, 184],
];
export const penche = u => Math.PI * TOURS.reduce((s, [a, b]) => s + doux(u, a, b), 0);
/* dans le reflet, une épave redevient navire : la plus lointaine d'abord. Au retour, la plus lointaine s'éteint la dernière. i : son rang, 0 au plus loin, 1 au plus près */
export const vivant = (u, i) => doux(u, 10 + 20 * i, 22 + 20 * i) * (1 - doux(u, 204 - 18 * i, 214 - 18 * i));

/* où ils sont échoués : de côté, au loin, et comment */
export const FLOTTE = [
  [-128, 92, { gite: 0.4, cap: 0.3, cle: 2 }],
  [-34, 90, { gite: 0.36, tangage: 0.06, cap: 0.22 }],
  [28, 72, { gite: -0.3, tangage: -0.09, cap: -0.12 }],
  [92, 96, { gite: 0.34, tangage: -0.05, cap: 0.26, cle: 6 }],
  [148, 74, { gite: -0.36, tangage: 0.07, cap: -0.18, cle: 7 }],
  [212, 92, { gite: 0.42, cap: 0.16, cle: 8 }],
  [268, 78, { gite: -0.3, tangage: 0.05, cap: 0.3, cle: 9 }],
  [-86, 200, { gite: -0.42, cap: -0.3, cle: 4 }],
  [2, 156, { gite: 0.5, cap: 0.4, cle: 3 }],
  [64, 168, { gite: -0.44, tangage: 0.06, cap: 0.05, cle: 10 }],
  [120, 150, { gite: 0.38, cap: -0.26, cle: 11 }],
  [180, 176, { gite: -0.4, tangage: -0.06, cap: 0.34, cle: 12 }],
  [250, 160, { gite: 0.36, cap: -0.1, cle: 13 }],
  [-30, 270, { gite: 0.3, tangage: 0.1, cap: 0.15, cle: 5 }],
  [100, 280, { gite: -0.34, cap: 0.3, cle: 14 }],
  [220, 290, { gite: 0.4, cap: -0.2, cle: 15 }],
];
/* les baleines du reflet : de côté, en hauteur, au loin ; leur taille ; à quelle allure elles vont */
export const BALEINES = [
  { x: 58, y: 46, z: 104, taille: 0.6, v: 1.9, a: -0.12, robe: '#456a92' },
  { x: 74, y: 40, z: 122, taille: 0.24, v: 2, a: -0.07, robe: '#4f77a0' },
  { x: 176, y: 66, z: 180, taille: 0.34, v: 1.2, a: -0.05, robe: '#3f6289' },
];
export const px = u => (u - LARGE[0]) * K;
