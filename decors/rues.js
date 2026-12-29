/* 6. LES VIEILLES RUES. La ville que la mer avait prise. Des siècles d'eau sur les murs, un bateau au milieu de la rue ; et, tout là-haut, une fenêtre allumée. */
import { hasard } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { coque, corde, espar, filet } from './choses.js';
import { etoile } from './plat.js';
import { promenade } from './promenade.js';
import { arche, casier, lueurDe, maison, mur, pave, pendre, reverbere, tonneau } from './ville.js';
import { objet } from './volume.js';

const X = 404,
  Y = -71,
  FACADE = PLAN + 2.7;
/* la rue monte de quatre marches, puis redescend de trois */
const MONTE = [8.4, 9, 9.6, 10.2].map(u => X + u),
  DESCEND = [21, 21.7, 22.4].map(u => X + u);
const sol = x => Y + (MONTE.filter(q => x > q).length - DESCEND.filter(q => x > q).length) * 0.17;
const H = 0.68, // de combien la ruelle est plus haute
  V = '#6a4048',
  B = '#3f5a72',
  T1 = '#5a6a4a';
const maisons = [
  {
    x0: -9,
    x1: -3.4,
    h: 5.4,
    t: 2.6,
    c: '#7d6a86',
    cle: 3,
    fen: [
      [0.3, 3.4, 0.8, 1.2],
      [0.75, 3.4, 0.8, 1.2],
    ],
    cheminee: 0.3,
  },
  {
    x0: -3.4,
    x1: 2.6,
    h: 5.9,
    t: 4.2,
    c: '#a08078',
    cle: 5,
    pignon: 1,
    colombes: 1,
    porte: [0.24, 1.15, 2.3, '#4f3a4c'],
    fen: [
      [0.68, 1.5, 1.1, 1.2, { volets: B }],
      [0.3, 4, 0.75, 1.15, { volets: B, pend: 1 }],
      [0.7, 4, 0.75, 1.15, { volets: B }],
      [0.5, 6.9, 0.6, 0.8],
    ],
    cheminee: 0.78,
  },
  {
    x0: 2.6,
    x1: 7.6,
    h: 6.8,
    t: 2.7,
    c: '#8a7488',
    cle: 9,
    porte: [0.72, 1.3, 2.5, '#6a4048'],
    fen: [
      [0.3, 1.5, 0.95, 1.25, { volets: V }],
      [0.28, 4.3, 0.8, 1.35, { volets: V }],
      [0.72, 4.3, 0.8, 1.35, { volets: V, pend: 1 }],
    ],
    lucarne: 0.5,
    cheminee: 0.82,
  },
  {
    x0: 7.6,
    x1: 11.6,
    h: 5.2,
    t: 4.4,
    c: '#94807c',
    cle: 12,
    pignon: 1,
    y: 0.5,
    p: 9,
    porte: [0.5, 1.2, 2.3, '#3f5a72'],
    fen: [
      [0.3, 3.2, 0.65, 1.1],
      [0.7, 3.2, 0.65, 1.1],
      [0.5, 5.6, 0.7, 1],
    ],
    colombes: 1,
    etage: 1.6,
  },
  {
    x0: 14.6,
    x1: 19.6,
    h: 7.4,
    t: 3,
    c: '#7d7090',
    cle: 16,
    y: H,
    p: 9,
    porte: [0.3, 1.25, 2.45, '#5a6a4a'],
    fen: [
      [0.72, 1.5, 1, 1.25, { volets: T1 }],
      [0.27, 4.4, 0.8, 1.35, { volets: T1 }],
      [0.72, 4.4, 0.8, 1.35, { volets: T1 }],
    ],
    lucarne: 0.62,
    lucarneFeu: 1,
    cheminee: 0.2,
  },
  {
    x0: 19.6,
    x1: 25.4,
    h: 5.6,
    t: 4.4,
    c: '#a58a80',
    cle: 21,
    pignon: 1,
    colombes: 1,
    y: 0.2,
    porte: [0.74, 1.2, 2.4, '#4f3a4c'],
    fen: [
      [0.3, 1.5, 1.2, 1.2, { volets: V, pend: 1 }],
      [0.3, 3.9, 0.75, 1.1, { volets: V }],
      [0.7, 3.9, 0.75, 1.1, { volets: V }],
      [0.5, 6.4, 0.65, 0.9],
    ],
    cheminee: 0.24,
  },
  {
    x0: 25.4,
    x1: 31,
    h: 6.5,
    t: 2.8,
    c: '#84748e',
    cle: 25,
    y: 0.17,
    porte: [0.5, 1.3, 2.4, '#6a4048'],
    fen: [
      [0.2, 1.5, 0.8, 1.2, { volets: B }],
      [0.8, 1.5, 0.8, 1.2, { volets: B }],
      [0.25, 4.2, 0.8, 1.3, { volets: B }],
      [0.75, 4.2, 0.8, 1.3, { volets: B, pend: 1 }],
    ],
    lucarne: 0.4,
    cheminee: 0.7,
  },
  {
    x0: 31,
    x1: 37,
    h: 5.6,
    t: 3,
    c: '#8f7a78',
    cle: 29,
    y: 0.17,
    fen: [
      [0.3, 3.6, 0.8, 1.2],
      [0.7, 3.6, 0.8, 1.2],
    ],
  },
].map(({ y = 0, ...q }) => maison({ ...q, x0: X + q.x0, x1: X + q.x1, y: Y + y, z: FACADE + (q.pignon ? 0 : 0.25) }));
/* la ruelle : elle s'enfonce entre deux maisons, passe sous une arche et monte jusqu'à une façade */
const montee = z => Y + H + Math.max(0, Math.floor((z - FACADE - 1.6) / 0.9)) * 0.16;
const ruelle = objet(FACADE + 15, v => {
  for (let i = 0; i < 26; i++) {
    const z = FACADE + 15 - i * 0.62 + 0.02;
    for (let k = 0; k < 4; k++) {
      const a = X + 11.4 + k * 0.84 + (i % 2) * 0.2;
      v.face(hasard(i, k) < 0.5 ? '#6b5a72' : '#5d4e66', [
        [a, montee(z), z - 0.6],
        [a + 0.8, montee(z), z - 0.6],
        [a + 0.8, montee(z), z - 0.03],
        [a, montee(z), z - 0.03],
      ]);
    }
    const [a, b] = [montee(z), montee(z - 0.62)];
    if (a !== b)
      v.face('#87748c', [
        [X + 11.4, b, z - 0.6],
        [X + 14.9, b, z - 0.6],
        [X + 14.9, a, z - 0.6],
        [X + 11.4, a, z - 0.6],
      ]);
  }
});
export const rues = promenade({
  nom: 'Les vieilles rues',
  mot: 'La ville que la mer avait prise. Une fenêtre est allumée.',
  x: X,
  large: 31,
  sol,
  plaine: FACADE + 24,
  vh: 262,
  choses: [
    maison({
      x0: X + 9.4,
      x1: X + 17,
      y: Y + 3,
      z: FACADE + 15,
      h: 5.4,
      t: 4.6,
      c: '#8a7488',
      cle: 33,
      pignon: 1,
      colombes: 1,
      porte: [0.5, 1.2, 2.2, '#4f3a4c'],
      fen: [
        [0.3, 3.4, 0.8, 1.1, { feu: 1 }],
        [0.7, 3.4, 0.8, 1.1],
      ],
    }),
    lueurDe(X + 11.7, Y + 6.9, FACADE + 15, 2.6),
    ruelle,
    maison({
      x0: X + 4,
      x1: X + 11.5,
      y: Y + 1.4,
      z: FACADE + 9.4,
      h: 7.4,
      t: 3.4,
      c: '#75688a',
      cle: 37,
      fen: [[0.8, 4.6, 0.8, 1.2]],
    }),
    maison({
      x0: X + 14.8,
      x1: X + 22,
      y: Y + 1.4,
      z: FACADE + 9.4,
      h: 8.4,
      t: 3.2,
      c: '#80708a',
      cle: 39,
      fen: [[0.2, 5, 0.8, 1.2]],
      cheminee: 0.3,
    }),
    arche(X + 11.2, X + 15, Y + H, FACADE + 5.4, 3.2, 5.4, 1.3),
    ...maisons,
    lueurDe(X + 17.7, Y + H + 8.6, FACADE + 1, 2),
    pave(X - 12, X + 42, PLAN - 9.6, FACADE, sol, [...MONTE, ...DESCEND]),
    reverbere(X + 7.6, Y + 4.4, FACADE - 0.05, 1),
    reverbere(X + 19.6, Y + 4.9, FACADE - 0.05, -1),
    corde([X + 2.4, Y + 5.6, FACADE - 0.4], [X + 8, Y + 6, FACADE - 0.4], 0.5, '#8a7a88', 0.02),
    /* un canot, posé par la dernière marée contre les marches */
    objet(PLAN + 1.7, v => {
      const { pose } = coque(v, {
        x: X + 23.6,
        y: Y + 0.06,
        z: PLAN + 1.62,
        L: 4.4,
        l: 1.5,
        h: 0.85,
        gite: -0.4,
        cap: 0.06,
        tangage: 0.05,
        tons: ['#d8c09c', '#3d7488', '#356478', '#c0513f'],
        n: 12,
        m: 5,
      });
      espar(v, pose([-1.2, 0.8, 0.4]), pose([2.4, 1.1, -0.5]), 0.04, '#b08a68');
    }),
    /* un filet qui sèche depuis cent ans */
    objet(FACADE - 0.3, v =>
      filet(
        v,
        [X + 26, Y + 3.9, FACADE - 0.3],
        [X + 29.6, Y + 4.1, FACADE - 0.3],
        [X + 29.2, Y + 1.4, FACADE - 0.5],
        [X + 26.4, Y + 1.2, FACADE - 0.5],
        9,
        7,
      ),
    ),
    tonneau(X + 4.2, Y, FACADE - 0.5),
    tonneau(X + 4.95, Y, FACADE - 0.62, 0.3, '#7a5648'),
    casier(X + 1.4, Y, FACADE - 0.6, 0.9),
    casier(X + 1.55, Y + 0.45, FACADE - 0.6, 0.8),
    tonneau(X + 16.2, Y + H, FACADE - 0.55, 0.36, '#6a5048'),
    etoile(X + 6.2, PLAN - 1.4, 0.18, '#c0655a', Y + 0.02),
    etoile(X + 13, PLAN + 1.4, 0.16, '#c0668a', Y + H + 0.02),
    /* devant nous : l'angle d'un mur, une rampe */
    objet(PLAN - 3.4, v => {
      mur(v, X - 4, X - 1.4, Y - 1, Y + 9, PLAN - 3.4, { cle: 8, c: '#4f4460' });
      pendre(v, X - 4, X - 1.4, Y + 5.6, PLAN - 3.5, 6, 1, 3);
      for (let i = 0; i < 6; i++)
        espar(v, [X + 15 + i * 0.55, Y - 0.2, PLAN - 3.2], [X + 15 + i * 0.55, Y + 0.82, PLAN - 3.2], 0.025, '#2a2038');
      espar(v, [X + 14.8, Y + 0.84, PLAN - 3.2], [X + 17.95, Y + 0.84, PLAN - 3.2], 0.04, '#2a2038');
    }),
  ],
});
