/* 3. LA FORÊT D'ALGUES. Elles flottaient, elles sont tombées. Mais elles sont pleines d'eau, et l'eau aime la lumière : quand la lanterne passe, elles se relèvent. */
import { hasard } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { flaque, rides } from './choses.js';
import { algue, etoile, pierre } from './plat.js';
import { promenade } from './promenade.js';

const X = 240;
/* du fond à nous : des rangs de plus en plus serrés */
const foret = [
  [152, 30, 17, 2.6],
  [139, 22, 12, 1.8],
  [130, 15, 9, 1.4],
  [123, 11, 6.4, 1],
].flatMap(([z, n, h, e], j) =>
  Array.from({ length: n }, (_, i) =>
    algue(X - 6 + (i + 0.7 * hasard(i, j)) * (44 / n), z + (hasard(i, j + 9) - 0.5) * 3 * e, h * (0.7 + 0.5 * hasard(i, j + 4)), {
      debout: j < 2 ? 0.88 : j < 3 ? 0.5 + 0.3 * hasard(i, 2) : 0.1,
    }),
  ),
);
export const algues = promenade({
  nom: 'La forêt d’algues',
  mot: 'Couchées dans le noir. La lanterne les relève.',
  x: X,
  large: 30,
  vh: [250],
  choses: [
    rides(119, 126, 0.55),
    rides(111.8, 118, 0.46),
    ...foret,
    pierre(X + 9, 125, 2.4, 1.5, 3),
    pierre(X + 20.5, 126.4, 3.2, 2.3, 5),
    pierre(X + 27, 121.4, 1.3, 0.7, 7),
    flaque(X + 14.5, 121, 2.8, 1.1, 2),
    flaque(X + 4, 121.6, 2.4, 0.9, 4),
    ...[2.4, 11.4, 19.6, 26].map((u, i) => algue(X + u, 115 + 0.3 * i, 3.6 + hasard(i, 6))),
    algue(X + 7, PLAN + 0.7, 4.6),
    algue(X + 17, PLAN + 0.8, 5),
    algue(X + 23.6, PLAN + 0.6, 4.4),
    etoile(X + 12, 116.8, 0.18, '#c8935e'),
  ],
});
