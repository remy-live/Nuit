/* ═════════════ LES SEMIS ═════════════
   Ce que la mer a laissé, par paquets : on les pose où l'on veut sur la carte. x : où ils commencent, en mètres. */
import { NUIT } from '../monde/paysage.js';
import { PLAN, relief } from '../monde/plan.js';
import { clocher } from '../film/tableaux/6-reflux.js';
import { hasard } from '../film/dessin.js';
import { coque, corde, feu, flaque, pieu } from './choses.js';
import { algue, etoile, pierre } from './plat.js';
import { objet } from './volume.js';

/* LE CHENAL : une file de pieux, une corde de l'un à l'autre ; elle mène au clocher */
export function chenal(x0) {
  const rang = Array.from({ length: 11 }, (_, i) => {
      const z = 121.5 + i ** 1.75 * 3.4;
      return [
        x0 + 15 - i * 0.4 - (z - 121) * 0.03 + 2.4 * Math.sin(i * 0.9),
        z,
        2.3 + 0.7 * hasard(i, 4),
        (hasard(i, 5) - 0.5) * 0.24,
      ];
    }),
    tete = ([x, z, h, p]) => [x + p * (h - 0.6), relief(x, z) - 0.3 + h - 0.6, z];
  return [
    { z: 470, dessin: oe => clocher(oe, NUIT, 1, 128, 470) },
    flaque(x0 + 7, 126, 5, 2.4, 1),
    flaque(x0 + 22, 121.4, 4.2, 1.5, 2),
    flaque(x0 + 30, 138, 9, 4, 3),
    flaque(x0 - 6, 145, 10, 4, 4),
    ...rang.map(([x, z, h, p]) => pieu(x, z, h, { penche: p })),
    ...rang.slice(1).map((q, i) => corde(tete(rang[i]), tete(q), 0.5 + 0.03 * i)),
    feu(rang[4][0], relief(rang[4][0], rang[4][1]) + rang[4][2] - 0.1, rang[4][1]),
    etoile(x0 + 17, 119.4, 0.22, '#e0a05a'),
    objet(120.6, v => {
      const x = x0 + 25;
      coque(v, {
        x,
        y: relief(x, 120.6) + 0.02,
        z: 120.6,
        L: 4,
        l: 1.5,
        h: 0.75,
        gite: -0.34,
        cap: 0.35,
        tons: ['#d9573c', '#e6d2b4', '#3f5f78'],
        pont: 0,
        n: 10,
        m: 5,
      });
    }),
  ];
}

/* LA FORÊT D'ALGUES : du fond à nous, des rangs de plus en plus serrés. Elles sont pleines d'eau, et l'eau aime la lumière : quand la lanterne passe, elles se relèvent. large : sa longueur */
export function foret(x0, large) {
  const rangs = [
    [152, 30, 17, 2.6],
    [139, 22, 12, 1.8],
    [130, 15, 9, 1.4],
    [123, 11, 6.4, 1],
  ];
  return rangs.flatMap(([z, n, h, e], j) => {
    const combien = Math.round((n * large) / 44);
    return Array.from({ length: combien }, (_, i) =>
      algue(
        x0 + (i + 0.7 * hasard(i, j)) * (large / combien),
        z + (hasard(i, j + 9) - 0.5) * 3 * e,
        h * (0.7 + 0.5 * hasard(i, j + 4)),
        {
          debout: j < 2 ? 0.88 : j < 3 ? 0.5 + 0.3 * hasard(i, 2) : 0.1,
        },
      ),
    );
  });
}
/* celles qui sont sous ses pas */
export const algues = (x0, large, n) =>
  Array.from({ length: n }, (_, i) =>
    algue(x0 + ((i + 0.6 * hasard(i, 17)) * large) / n, PLAN + 0.6 + 0.5 * hasard(i, 18), 3.6 + 1.6 * hasard(i, 6)),
  );
