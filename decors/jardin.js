/* 4. LE JARDIN. Un récif resté debout : des parasols plus hauts qu'elle, des ramures, des boules. La nuit garde ses couleurs ; la lanterne les rend, une à une. */
import { flaque, rides } from './choses.js';
import { BRAISE, MIEL, PRUNE, ROSE, boule, eventail, lointain, parasol, ramure, recif } from './corail.js';
import { benitier, etoile } from './plat.js';
import { promenade } from './promenade.js';

const X = 280;
export const jardin = promenade({
  nom: 'Le jardin de corail',
  mot: 'La nuit garde ses couleurs. La lanterne les rend, une à une.',
  x: X,
  large: 30,
  vh: [236],
  choses: [
    rides(111.8, 119, 0.5),
    /* au loin, le récif continue : une seule ligne, de la même nuit */
    recif(
      X + 6,
      150,
      [
        [-16, 3.4, 9],
        [-5, 5.2, 9],
        [7, 3.6, 10],
      ],
      '#7c6684',
    ),
    parasol(X - 4, 148, 11, 7, lointain(PRUNE), 3, {
      etages: [
        [1, 1, 0.1],
        [0.72, 0.6, -0.72],
      ],
    }),
    ramure(X + 9, 149, 9.4, lointain(ROSE), 5),
    ramure(X + 14, 147, 6.4, lointain(PRUNE), 6),
    recif(
      X + 32,
      146,
      [
        [-9, 3.2, 8],
        [2, 5.6, 9],
        [13, 3.4, 9],
      ],
      '#7c6684',
    ),
    parasol(X + 28, 145, 10, 6.4, lointain(ROSE), 8, {
      etages: [
        [1, 1, 0],
        [0.7, 0.55, 0.8],
      ],
    }),
    ramure(X + 42, 144, 8.4, lointain(PRUNE), 11),
    /* un deuxième rang, qui ferme le jardin */
    eventail(X - 3, 134, 5, lointain(ROSE, 0.25), 6),
    ramure(X + 3.6, 135, 5.6, lointain(PRUNE, 0.25), 15, 4),
    parasol(X + 15, 136, 7, 4.8, lointain(BRAISE, 0.3), 4, {
      etages: [
        [1, 1, 0],
        [0.68, 0.62, -0.8],
      ],
    }),
    eventail(X + 22.6, 134, 4.6, lointain(PRUNE, 0.2), 9),
    ramure(X + 33, 134, 6, lointain(BRAISE, 0.25), 21, 4),
    /* le premier massif : un grand parasol qui passe au-dessus du chemin, une ramure à son pied */
    recif(X + 3.4, 128, [
      [-3.2, 0.9, 2.6],
      [0.2, 1.5, 2.8],
      [3.4, 0.8, 2.4],
    ]),
    parasol(X + 2.6, 124.8, 5, 4, PRUNE, 1, {
      etages: [
        [1, 1, 0.1],
        [0.62, 0.52, -0.62],
      ],
    }),
    ramure(X + 6.6, 124.6, 2.9, BRAISE, 2),
    boule(X + 0.4, 122.6, 0.95, ROSE, 4),
    boule(X + 1.7, 121.9, 0.42, MIEL, 6),
    boule(X + 4.6, 122.8, 0.62, MIEL, 14),
    boule(X + 7.9, 123, 0.5, PRUNE, 9),
    boule(X + 8.6, 122.4, 0.28, ROSE, 19),
    /* la clairière : le bénitier, et la flaque où il se regarde */
    eventail(X + 10.8, 126, 3.4, ROSE, 3),
    boule(X + 15.8, 125.2, 1.7, PRUNE, 2, 0.76),
    ramure(X + 17.6, 125.8, 2.2, MIEL, 17),
    benitier(X + 13, 122.4, 0.95),
    flaque(X + 12.6, 120.6, 2.4, 0.7, 3),
    boule(X + 14.7, 122, 0.3, BRAISE, 22),
    /* le deuxième massif : la ramure est la plus haute, et le parasol passe au-dessus du chemin */
    recif(X + 24, 128.4, [
      [-3.6, 0.9, 2.4],
      [0, 1.7, 3],
      [4, 1, 2.6],
    ]),
    ramure(X + 21.4, 125.6, 4.6, BRAISE, 7, 4),
    parasol(X + 26, 123.6, 4.6, 3.7, ROSE, 5, {
      etages: [
        [1, 1, -0.1],
        [0.6, 0.5, 0.68],
      ],
    }),
    boule(X + 19.4, 122.8, 0.5, ROSE, 5),
    boule(X + 23.4, 122.6, 0.85, MIEL, 3),
    boule(X + 24.5, 122, 0.4, PRUNE, 24),
    boule(X + 28.6, 122.6, 0.6, PRUNE, 8),
    eventail(X + 30, 124.4, 2.4, PRUNE, 12),
    /* devant nous, presque rien */
    ramure(X + 1, 114.4, 1.3, PRUNE, 13, 2),
    boule(X + 18.2, 114.6, 0.5, ROSE, 12),
    etoile(X + 9.4, 116.6, 0.2, BRAISE),
    etoile(X + 24, 116.4, 0.2, MIEL),
  ],
});
