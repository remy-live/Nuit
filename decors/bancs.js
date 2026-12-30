/* 1. LES BANCS DE SABLE. La mer s'est retirée d'un coup : elle a laissé ses flaques, et des pieux qui marquaient le chenal. Ils mènent au clocher. */
import { flaque, pieu } from './choses.js';
import { etoile } from './plat.js';
import { promenade } from './promenade.js';
import { chenal } from './semis.js';

const X = 150;
export const bancs = promenade({
  nom: 'Les bancs de sable',
  mot: 'Des pieux marquaient le chenal. Ils vont jusqu’au clocher.',
  x: X,
  large: 30,
  choses: [
    ...chenal(X),
    flaque(X + 3, 115.4, 2.6, 0.7, 5),
    flaque(X + 13, 116.2, 1.6, 0.5, 6),
    pieu(X + 26, 115.3, 2.6, { penche: 0.14, r: 0.16 }),
    pieu(X - 1, 114.9, 2.2, { penche: -0.1, r: 0.15 }),
    etoile(X + 6, 116.8, 0.2),
    etoile(X + 11, 115.6, 0.16, '#c0668a'),
  ],
});
