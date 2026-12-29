/* 4. LE JARDIN. Le seul endroit où le fond de la mer a des couleurs. La nuit les garde ; la lanterne les rend, une à une. */
import { hasard } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { flaque, rides } from './choses.js';
import { algue, anemone, benitier, conque, eponges, etoile, gorgone, oursin, pierre, plateaux } from './plat.js';
import { promenade } from './promenade.js';

const X = 280,
  [ROUGE, OCRE, ROSE, VERT, MAUVE] = ['#c0655a', '#c8935e', '#b8688c', '#5a9a98', '#8c70b0'];
/* trois massifs, et du sable entre eux : chacun a son grand, ses moyens, et ce qui vit à leur pied */
export const jardin = promenade({
  nom: 'Le jardin de corail',
  mot: 'La nuit garde ses couleurs. La lanterne les rend, une à une.',
  x: X,
  large: 30,
  vh: [236],
  choses: [
    rides(118.6, 134, 0.6),
    rides(111.8, 118, 0.46),
    pierre(X - 4, 146, 12, 6.4, 2, '#5e4c6c'),
    pierre(X + 19, 150, 15, 8, 5, '#5e4c6c'),
    pierre(X + 40, 144, 11, 6, 9, '#5e4c6c'),
    ...Array.from({ length: 12 }, (_, i) =>
      algue(X - 6 + i * 3.7, 139 + 3 * hasard(i, 2), 6 + 3 * hasard(i, 5), { debout: 0.8 }),
    ),
    /* le premier massif */
    pierre(X + 4.6, 125.4, 3.6, 2.2, 3),
    gorgone(X + 2.2, 124.4, 3.4, ROSE, 3),
    gorgone(X + 6.8, 124.2, 2.6, MAUVE, 8),
    eponges(X + 4.6, 122.6, 1, OCRE, 4),
    anemone(X + 2.6, 120.6, 0.6, ROUGE, 2),
    anemone(X + 6.6, 120.2, 0.5, VERT, 5),
    /* le deuxième, autour du bénitier */
    pierre(X + 13.8, 127, 4.4, 2.6, 6),
    plateaux(X + 11.4, 123.4, 1.3, VERT, 2),
    gorgone(X + 16, 124.2, 3.1, ROUGE, 12),
    plateaux(X + 16.6, 121.6, 0.8, MAUVE, 6),
    benitier(X + 13.4, 121.2, 0.95),
    anemone(X + 10.8, 119.8, 0.55, ROSE, 3),
    oursin(X + 15.4, 119.6, 0.2),
    /* le troisième : la conque */
    conque(X + 24.4, 124.4, 2.1),
    gorgone(X + 28.6, 125, 3.2, OCRE, 15),
    eponges(X + 20.4, 122.2, 0.9, ROSE, 9),
    anemone(X + 22, 120, 0.6, OCRE, 7),
    anemone(X + 27.6, 120.4, 0.5, MAUVE, 9),
    algue(X + 21.2, 124.6, 3),
    algue(X + 8.6, 122.4, 2.6),
    flaque(X + 9, 121.6, 1.9, 0.8, 3),
    flaque(X + 18.8, 120.2, 1.5, 0.5, 6),
    /* devant nous, quelques silhouettes */
    gorgone(X + 0.4, 114.6, 1.9, ROUGE, 20),
    algue(X + 18, 114.6, 2.6),
    pierre(X + 27, 114.8, 0.9, 0.5, 11),
    oursin(X + 6, 116.2, 0.18),
    etoile(X + 3.4, 116.6, 0.2, ROUGE),
    etoile(X + 12.4, 116.4, 0.2, OCRE),
    etoile(X + 24, PLAN + 0.9, 0.2, ROSE),
  ],
});
