/* 1. LES BANCS DE SABLE. La mer s'est retirée d'un coup : elle a laissé ses rides, ses flaques, et des pieux qui marquaient le chenal. Ils mènent au clocher. */
import { NUIT } from '../monde/paysage.js';
import { relief } from '../monde/plan.js';
import { clocher } from '../film/tableaux/6-reflux.js';
import { hasard } from '../film/dessin.js';
import { coque, corde, feu, flaque, pieu, rides } from './choses.js';
import { etoile } from './plat.js';
import { promenade } from './promenade.js';
import { objet } from './volume.js';

const X = 150,
  rang = Array.from({ length: 11 }, (_, i) => {
    const z = 121.5 + i ** 1.75 * 3.4;
    return [
      X + 15 - i * 0.4 - (z - 121) * 0.03 + 2.4 * Math.sin(i * 0.9),
      z,
      2.3 + 0.7 * hasard(i, 4),
      (hasard(i, 5) - 0.5) * 0.24,
    ];
  }),
  tete = ([x, z, h, p]) => [x + p * (h - 0.6), relief(x, z) - 0.3 + h - 0.6, z];
export const bancs = promenade({
  nom: 'Les bancs de sable',
  mot: 'Des pieux marquaient le chenal. Ils vont jusqu’au clocher.',
  x: X,
  large: 30,
  choses: [
    { z: 470, dessin: oe => clocher(oe, NUIT, 1, 128, 470) },
    rides(118.4, 150),
    rides(111.6, 118, 0.42),
    flaque(X + 7, 126, 5, 2.4, 1),
    flaque(X + 22, 121.4, 4.2, 1.5, 2),
    flaque(X + 30, 138, 9, 4, 3),
    flaque(X - 6, 145, 10, 4, 4),
    flaque(X + 3, 115.4, 2.6, 0.7, 5),
    flaque(X + 13, 116.2, 1.6, 0.5, 6),
    ...rang.map(([x, z, h, p]) => pieu(x, z, h, { penche: p })),
    ...rang.slice(1).map((q, i) => corde(tete(rang[i]), tete(q), 0.5 + 0.03 * i)),
    feu(rang[4][0], relief(rang[4][0], rang[4][1]) + rang[4][2] - 0.1, rang[4][1]),
    pieu(X + 26, 115.3, 2.6, { penche: 0.14, r: 0.16 }),
    pieu(X - 1, 114.9, 2.2, { penche: -0.1, r: 0.15 }),
    etoile(X + 6, 116.8, 0.2),
    etoile(X + 17, 119.4, 0.22, '#e0a05a'),
    etoile(X + 11, 115.6, 0.16, '#c0668a'),
    objet(120.6, v => {
      const x = X + 25;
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
  ],
});
