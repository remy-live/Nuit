/* 3. LA FORÊT D'ALGUES. Elles flottaient, elles sont tombées. Mais elles sont pleines d'eau, et l'eau aime la lumière : quand la lanterne passe, elles se relèvent. */
import { hasard } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { flaque } from './choses.js';
import { algue, etoile, pierre } from './plat.js';
import { promenade } from './promenade.js';
import { foret } from './semis.js';

const X = 240;
export const algues = promenade({
  nom: 'La forêt d’algues',
  mot: 'Couchées dans le noir. La lanterne les relève.',
  x: X,
  large: 30,
  vh: [250],
  choses: [
    ...foret(X - 6, 44),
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
