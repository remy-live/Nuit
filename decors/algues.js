/* 3. LA FORÊT D'ALGUES. Elles flottaient, elles sont tombées. Mais elles sont pleines d'eau, et l'eau aime la lumière : quand la lanterne passe, elles se relèvent. */
import { hasard } from '../film/dessin.js';
import { PLAN, relief } from '../monde/plan.js';
import { algue, chemin, etoile, flaque, rides } from './choses.js';
import { promenade } from './promenade.js';
import { objet } from './volume.js';

const X = 240,
  y = (x, z) => relief(x, z),
  rocher = (x, z, r, h, cle, c = '#5d4766') =>
    objet(z, v => v.pierre(c, x, y(x, z) - 0.4, z, r, h, r * 0.8, { cotes: 8, etages: 4, cle, clair: 0.12 }));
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
  vh: 250,
  choses: [
    rides(119, 126, 0.55),
    rides(111.8, 118, 0.46),
    ...foret,
    rocher(X + 9, 124.5, 2, 1.7, 3),
    rocher(X + 20.5, 126, 2.8, 2.6, 5),
    rocher(X + 27, 121.2, 1.2, 0.9, 7),
    flaque(X + 14.5, 121, 2.8, 1.1, 2),
    flaque(X + 4, 121.6, 2.4, 0.9, 4),
    ...[2.4, 11.4, 19.6, 26].map((u, i) => algue(X + u, 115 + 0.3 * i, 3.6 + hasard(i, 6))),
    algue(X + 7, PLAN + 0.7, 4.6),
    algue(X + 17, PLAN + 0.8, 5),
    algue(X + 23.6, PLAN + 0.6, 4.4),
    etoile(X + 12, 116.8, 0.18, '#e0a05a'),
    objet(PLAN + 1.6, v => {
      /* une branche de bois flotté, prise entre deux pierres */
      const a = X + 10.6,
        b = y(a, PLAN + 1.6);
      v.tube(
        '#a08078',
        chemin(6, u => [a + u * 3.4, b + 0.2 + 0.9 * Math.sin(u * 2.4), PLAN + 1.6 + 0.3 * u]),
        u => 0.15 * (1 - 0.7 * u),
        { cotes: 5 },
      );
    }),
  ],
});
