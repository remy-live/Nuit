/* 5. LE PORT À SEC. Le quai est devenu une falaise, les bateaux se sont couchés sur la vase, et les échelles ne mènent plus à l'eau. */
import { entre, hasard } from '../film/dessin.js';
import { PLAN, relief } from '../monde/plan.js';
import { BOIS, coque, corde, espar, feu, filet, flaque, pieu, rides } from './choses.js';
import { algue, chemin } from './plat.js';
import { promenade } from './promenade.js';
import { JOINT, casier, lueurDe, maison, mur, pendre, tonneau } from './ville.js';
import { objet } from './volume.js';

const X = 352,
  y = (x, z) => relief(x, z),
  QUAI = 127,
  HAUT = y(X + 16, 124) + 4.7,
  PIED = y(X + 16, 126) - 2;
const maisons = [
  {
    x0: -8,
    x1: -2.4,
    h: 5,
    t: 2.6,
    c: '#7d6a86',
    cle: 41,
    fen: [
      [0.3, 3, 0.8, 1.1],
      [0.72, 3, 0.8, 1.1],
    ],
  },
  {
    x0: -2.4,
    x1: 3,
    h: 4.8,
    t: 3.8,
    c: '#a08078',
    cle: 43,
    pignon: 1,
    colombes: 1,
    porte: [0.7, 1.2, 2.2, '#4f3a4c'],
    fen: [
      [0.3, 1.4, 0.9, 1.1, { volets: '#3f5a72' }],
      [0.5, 3.4, 0.8, 1],
    ],
  },
  {
    x0: 5.4,
    x1: 11,
    h: 5.8,
    t: 2.6,
    c: '#84748e',
    cle: 47,
    porte: [0.24, 1.3, 2.3, '#6a4048'],
    fen: [
      [0.7, 1.4, 1, 1.2, { volets: '#6a4048' }],
      [0.3, 3.8, 0.8, 1.2],
      [0.7, 3.8, 0.8, 1.2, { feu: 1 }],
    ],
    cheminee: 0.8,
  },
  {
    x0: 11,
    x1: 15.4,
    h: 4.6,
    t: 3.9,
    c: '#94807c',
    cle: 51,
    pignon: 1,
    porte: [0.5, 1.8, 2.5, '#3f5a72'],
    fen: [[0.5, 3.9, 0.9, 1]],
  },
  {
    x0: 15.4,
    x1: 22,
    h: 6.4,
    t: 3,
    c: '#7d7090',
    cle: 53,
    porte: [0.5, 1.4, 2.4, '#5a6a4a'],
    fen: [
      [0.18, 1.4, 0.9, 1.2, { volets: '#5a6a4a' }],
      [0.82, 1.4, 0.9, 1.2, { volets: '#5a6a4a', pend: 1 }],
      [0.2, 4.2, 0.8, 1.3],
      [0.5, 4.2, 0.8, 1.3],
      [0.8, 4.2, 0.8, 1.3],
    ],
    lucarne: 0.4,
    cheminee: 0.1,
  },
  {
    x0: 24.6,
    x1: 30,
    h: 5.2,
    t: 4,
    c: '#a58a80',
    cle: 57,
    pignon: 1,
    colombes: 1,
    fen: [
      [0.3, 3, 0.8, 1.1],
      [0.7, 3, 0.8, 1.1],
      [0.5, 5.4, 0.7, 0.9],
    ],
    porte: [0.5, 1.2, 2.2, '#4f3a4c'],
  },
  {
    x0: 30,
    x1: 36,
    h: 5.8,
    t: 2.8,
    c: '#84748e',
    cle: 59,
    fen: [
      [0.3, 3.8, 0.8, 1.2],
      [0.7, 3.8, 0.8, 1.2],
    ],
  },
].map(q => maison({ ...q, x0: X + q.x0, x1: X + q.x1, y: HAUT, z: QUAI + 6, p: 6 }));
/* le quai : un mur de grosses pierres, sa margelle, ses anneaux, et une échelle qui s'arrête à mi-hauteur */
const quai = objet(QUAI + 0.2, v => {
  v.pan('#6b5a72', [X - 14, HAUT, QUAI], [X + 46, HAUT, QUAI], [X + 46, HAUT, QUAI + 6], [X - 14, HAUT, QUAI + 6], 44, 5, {
    joint: JOINT,
    grain: 0.1,
  });
  mur(v, X - 14, X + 46, PIED, HAUT - 0.3, QUAI, { rang: 0.72, long: 1.5, maree: 6.4, cle: 61, grain: 0.05 });
  v.boite('#93818f', X - 14, HAUT - 0.3, QUAI - 0.22, X + 46, HAUT + 0.02, QUAI + 0.6, {
    n: [40, 1, 1],
    joint: JOINT,
    grain: 0.1,
  });
  pendre(v, X - 14, X + 46, HAUT - 2, QUAI - 0.05, 74, 0.9, 7);
  pendre(v, X - 14, X + 46, HAUT - 3.2, QUAI - 0.05, 60, 0.7, 11);
  for (const u of [4.6, 12.4, 27.4]) {
    v.tube(
      '#4a3a48',
      chemin(8, k => [X + u + Math.cos(k * 6.28) * 0.2, HAUT - 1.6 + Math.sin(k * 6.28) * 0.2, QUAI - 0.12]),
      0.035,
      { cotes: 4, avant: 0.3 },
    );
    v.boite('#4a3a48', X + u - 0.1, HAUT - 1.4, QUAI - 0.12, X + u + 0.1, HAUT - 1.24, QUAI, { avant: 0.3 });
  }
  for (const s of [-1, 1])
    espar(v, [X + 15.6 + s * 0.24, HAUT + 0.7, QUAI - 0.25], [X + 15.6 + s * 0.24, HAUT - 3, QUAI - 0.25], 0.04, '#7d4a3c', {
      avant: 0.3,
    });
  for (let i = 0; i < 9; i++)
    v.fil('#a8604a', [X + 15.36, HAUT - 0.1 - i * 0.34, QUAI - 0.27], [X + 15.84, HAUT - 0.1 - i * 0.34, QUAI - 0.27], 0.025, {
      avant: 0.35,
    });
  /* les bittes, où il reste un tour de corde */
  for (const u of [1.6, 9.4, 18.2, 29]) {
    v.tube(
      '#3a2c40',
      [
        [X + u, HAUT, QUAI + 0.5],
        [X + u, HAUT + 0.42, QUAI + 0.5],
      ],
      0.17,
      { cotes: 7 },
    );
    v.pierre('#4a3a50', X + u, HAUT + 0.4, QUAI + 0.5, 0.25, 0.16, 0.25, { cotes: 8, etages: 2, bosse: 0 });
    v.tube(
      '#a8834c',
      [
        [X + u, HAUT + 0.12, QUAI + 0.5],
        [X + u, HAUT + 0.26, QUAI + 0.5],
      ],
      0.21,
      { cotes: 7, avant: 0.1 },
    );
  }
});
/* l'escalier taillé dans le quai : il descend jusqu'à la vase */
const escalier = objet(QUAI - 0.1, v => {
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = X + 20.6 + i * 0.42,
      h = entre(y(X + 20.6, 125.8) + 0.1, HAUT, (i + 1) / n);
    v.boite('#74627a', a, PIED, QUAI - 1.5, a + 0.43, h, QUAI, { dessus: '#a894a8', avant: 0.2 });
  }
});
/* la grue de bois : elle tient encore un canot au bout de sa corde */
const grue = objet(QUAI + 1, v => {
  const [a, b, c] = [X + 7.6, HAUT, QUAI + 1.6];
  espar(v, [a, b, c], [a + 0.2, b + 4.6, c], 0.2, '#6f4c40');
  espar(v, [a - 1.3, b, c + 0.4], [a + 0.1, b + 3.2, c], 0.12, '#6f4c40');
  espar(v, [a + 1.2, b, c + 0.5], [a + 0.15, b + 3, c], 0.12, '#6f4c40');
  espar(v, [a - 1.4, b + 3.7, c + 0.5], [a + 3, b + 6, c - 4.4], 0.15, '#7d5648');
  v.fil('#a8834c', [a + 0.2, b + 4.6, c], [a + 3, b + 5.9, c - 4.3], 0.025);
  v.tube(
    '#c9954a',
    chemin(8, k => [a + 3 + Math.cos(k * 6.28) * 0.2, b + 5.7 + Math.sin(k * 6.28) * 0.2, c - 4.4]),
    0.06,
    { cotes: 4 },
  );
});
const pendu = objet(QUAI - 2.7, (v, t) => {
  const [a, b, c] = [X + 10.6 + 0.12 * Math.sin(t * 0.6), HAUT + 0.9, QUAI - 2.8];
  v.fil('#a8834c', [X + 10.6, HAUT + 5.6, c], [a, b + 1.7, c], 0.03);
  const { pose } = coque(v, {
    x: a,
    y: b - 0.6,
    z: c,
    L: 3.8,
    l: 1.4,
    h: 0.8,
    gite: 0.06,
    cap: 0.5 + 0.1 * Math.sin(t * 0.3),
    tangage: 0.05 * Math.sin(t * 0.6),
    tons: ['#d9573c', '#e6d2b4', '#3f5f78'],
    n: 10,
    m: 5,
  });
  for (const u of [-1.5, 1.5]) v.fil('#a8834c', pose([u, 0.8, 0]), [a, b + 1.7, c], 0.025);
});
/* deux bateaux de pêche, sur leurs béquilles */
const bateau = (x, z, L, tons, toit, o = {}) =>
  objet(z, v => {
    const l = L * 0.34,
      h = L * 0.29,
      { pose } = coque(v, { x, y: y(x, z) - 0.15, z, L, l, h, gite: 0, tons, pont: 1, n: 16, m: 7, ...o }),
      s = L / 9;
    v.caisson('#d8b48c', -3.2 * s, 2.3 * s, -0.95 * s, -0.8 * s, 4.3 * s, 0.95 * s, pose, { dessus: toit });
    for (const u of [-3, -1.9])
      v.caisson('#203248', u * s, 3.2 * s, -1 * s, (u + 0.75) * s, 3.9 * s, -0.94 * s, pose, { avant: 0.2 });
    v.caisson(toit, -3.5 * s, 4.3 * s, -1.2 * s, -0.5 * s, 4.45 * s, 1.2 * s, pose);
    espar(v, pose([0.6 * s, 2.4 * s, 0]), pose([0.7 * s, 7.4 * s, 0]), 0.11 * s);
    espar(v, pose([0.6 * s, 3.4 * s, 0]), pose([3.8 * s, 6 * s, 0]), 0.07 * s);
    v.fil('#6b5866', pose([0.7 * s, 7.3 * s, 0]), pose([4.6 * s, 2.9 * s, 0]), 0.02);
    v.fil('#6b5866', pose([0.7 * s, 7.3 * s, 0]), pose([-4.3 * s, 2.7 * s, 0]), 0.02);
    for (const u of [-1.6, 1.4])
      espar(
        v,
        pose([u * s, 2 * s, -l * 0.5]),
        [x + u * s * 1.1, y(x + u * s, z - l * 0.75) - 0.1, z - l * 0.78],
        0.09,
        '#8a6a55',
      );
  });
/* le ponton : elle passe dessous */
const ponton = [PLAN + 2, PLAN - 1.8].map((z, k) =>
  objet(z, v => {
    const [a, b, h] = [X + 25.4, X + 34.6, y(X + 30, PLAN) + 3.5];
    for (let i = 0; i < 4; i++) {
      const u = entre(a + 0.3, b - 0.3, i / 3);
      v.tube(
        '#5e463f',
        [
          [u, y(u, z) - 0.4, z],
          [u + 0.04, h, z],
        ],
        0.16,
        { cotes: 7 },
      );
      v.tube(
        '#38304a',
        [
          [u, y(u, z) - 0.4, z],
          [u, y(u, z) + 1.2, z],
        ],
        0.21,
        { cotes: 7, avant: 0.05 },
      );
      if (i < 3) v.fil('#5e463f', [u, h - 0.3, z], [entre(a + 0.3, b - 0.3, (i + 1) / 3), y(u, z) + 1.6, z], 0.06);
    }
    if (k) return;
    v.pan('#8a6650', [a, h, PLAN - 2], [b, h, PLAN - 2], [b, h, PLAN + 2.2], [a, h, PLAN + 2.2], 26, 1, {
      joint: JOINT,
      grain: 0.16,
      avant: 0,
    });
  }),
);
const rive = objet(PLAN - 2, v => {
  const [a, b, h] = [X + 25.4, X + 34.6, y(X + 30, PLAN) + 3.5];
  v.boite('#7d5a48', a, h - 0.3, PLAN - 2.1, b, h + 0.06, PLAN - 1.95, { n: [7, 1, 1], joint: JOINT });
  pendre(v, a, b, h - 0.28, PLAN - 2.12, 14, 0.6, 9);
});
export const port = promenade({
  nom: 'Le port à sec',
  mot: 'Le quai est devenu une falaise. Une grue tient encore son canot.',
  x: X,
  large: 34,
  vh: [262],
  choses: [
    ...maisons,
    lueurDe(X + 9.3, HAUT + 4.4, QUAI + 6, 2.2),
    quai,
    escalier,
    grue,
    pendu,
    tonneau(X + 13, HAUT, QUAI + 1.2),
    tonneau(X + 13.8, HAUT, QUAI + 1.4, 0.3),
    casier(X + 3, HAUT, QUAI + 1, 1),
    casier(X + 3.2, HAUT + 0.5, QUAI + 1, 0.9),
    rides(118.4, 126.6, 0.55),
    rides(111.8, 118, 0.46),
    bateau(X + 3.4, 123.6, 8, ['#e0c4a0', '#c0513f', '#a8443a', '#6a3a4a', '#4a2f48'], '#3d7488', { cap: -0.12 }),
    bateau(X + 17.4, 122.8, 7, ['#e6d2b4', '#3d7488', '#356478', '#c0513f', '#8f3c3c'], '#b0503f', { cap: 0.16 }),
    flaque(X + 10.4, 122.6, 3, 1.2, 3),
    flaque(X + 24, 121.4, 2.2, 0.9, 5),
    flaque(X + 7, 115.6, 2.4, 0.7, 8),
    flaque(X + 18.6, 115.2, 2, 0.5, 9),
    ...ponton,
    rive,
    feu(X + 28.2, y(X + 30, PLAN) + 2.9, PLAN + 1.6),
    corde([X + 9.4, HAUT + 0.2, QUAI + 0.4], [X + 6.6, y(X + 6.6, 123) + 2.4, 123], 0.6),
    corde([X + 18.2, HAUT + 0.2, QUAI + 0.4], [X + 20.2, y(X + 20, 122.8) + 2.1, 122.8], 0.5),
    ...[0.4, 8.6, 13.2, 22.6].map((u, i) => algue(X + u, 125.6, 1.8 + 0.8 * hasard(i, 3))),
    pieu(X + 12, 115, 2.4, { penche: 0.08, r: 0.17, c: BOIS }),
    objet(PLAN + 2.2, v =>
      filet(
        v,
        [X + 11.4, y(X + 11, 120) + 2.2, PLAN + 2.4],
        [X + 14, y(X + 14, 120) + 2.4, PLAN + 2.4],
        [X + 14.2, y(X + 14, 120) + 0.2, PLAN + 2],
        [X + 11.2, y(X + 11, 120) + 0.1, PLAN + 2],
        8,
        7,
      ),
    ),
    pieu(X + 11.3, PLAN + 2.4, 2.5, { r: 0.1 }),
    pieu(X + 14.1, PLAN + 2.4, 2.7, { r: 0.1, penche: 0.03 }),
  ],
});
