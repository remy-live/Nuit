/* ═════════════ LA DESCENTE, CE QU'ON VOIT ═════════════
   Le paysage, la montagne et le phare viennent de la carte (monde/). Ici, ce que les hommes ont laissé sur la roche : l'échelle d'amarrage, le canot, le filet, le mât, l'épave ; et la lumière de la lanterne sur tout ça. */
import {
  T,
  TAU,
  borne,
  dans,
  doux,
  entre,
  halo,
  hasard,
  lumiere,
  melange,
  placer,
  poly,
  rect,
  rond,
  trait,
} from '../film/dessin.js';
import { LOIN, camera, carteDeLaLanterne, dansLImage, devantElle, epave, horizon } from '../monde/paysage.js';
import { BORD, CHENAL, GLISSIERE, K, PARVIS, PLAN, X0, Y0, demiPhare, duPhare, solDuFond, surLEpave } from '../monde/plan.js';
import { dehors } from '../phare/decor.js';
import { eclaire, lueur, rayonner } from '../monde/clarte.js';
import { creux, enfouir, montagneDePres } from '../monde/roche.js';
import { viser } from '../monde/vue.js';
import { algues, chenal, foret } from '../decors/semis.js';
import { deuxEaux } from '../remontee/mer.js';
import { DRISSE, ECHELLES, FANAUX, MAT, VOILE } from './choses.js';

/* ── LE CADRE ── où l'on est décide de quelle distance on regarde : [x0, y0, x1, y1, hauteur du cadre, de combien on regarde plus loin vers la droite] */
const CADRES = [
  [62, 60, 470, 250, 210], // devant le phare
  [470, 200, 640, 310, 240], // au bord du vide
  [590, 295, 700, 590, 270], // pendue le long du front
  [320, 560, 640, 730, 150], // la grotte
  [300, 690, 640, 1080, 260], // le toboggan
  [615, 1040, 745, 1110, 170], // la bouche
  [690, 1096, 900, 1470, 280], // le filet, puis le contrepoids
  [320, 1300, 1140, 1590, 230], // l'épaule
  [1130, 1560, 1520, 1900, 330], // la voile
  [1480, 1840, 1660, 2260, 340], // la poupe, et la lagune dessous
  [1640, 2150, 2140, 2400, 230],
  [2140, 1980, 2930, 2300, 240], // le banc de sable
  [2900, 1880, 3150, 2300, 250], // les algues
  [3150, 1880, 3520, 2300, 280], // le récif
  [3520, 1980, 3900, 2400, 300, 110], // le chenal, et le mât d'en face
  [3900, 1980, 4700, 2400, 240],
  [4700, 1900, 5700, 2400, 262], // le jardin de corail
  [5860, 560, 6068, 720, 240], // la première terrasse, et l'algue
  [6040, 410, 6240, 552, 230],
  [6222, 200, 6500, 402, 250], // la troisième, et ses marches
  [6500, 40, 7700, 300, 262], // le port
];
/* l'image d'ensemble : en bas, le phare et elle ; plus elle remonte, plus elle s'ouvre, jusqu'à tenir les deux rives */
function ensemble(x) {
  const k = doux(x, 4500, 6500),
    vh = entre(LOIN, 4700, k);
  return { x: entre(entre(700, 2300, borne((x - 1600) / 2700, 0, 1)), 3640, k), y: vh / 2 - entre(720, 1650, k), vh };
}
export function cadrer(e) {
  return (r, P, m, k) => {
    let [vh, devant] = [200, 0];
    for (const [x0, y0, x1, y1, h, d = 0] of CADRES) if (P.x >= x0 && P.x <= x1 && P.y >= y0 && P.y <= y1) [vh, devant] = [h, d];
    /* la marée : on lève les yeux avec le rayon, on voit venir la mer ; puis on nage avec elle ; puis on la regarde partir, et le rayon mourir */
    const { maree } = e.suite,
      leve = doux(maree.t, 0.1, 1.4) * (1 - doux(maree.t, 5.5, 8)),
      part = doux(maree.parti, 0.1, 1.4);
    if (maree.t) {
      vh = entre(entre(entre(vh, 350, doux(maree.t, 0.1, 1.4)), 440, leve), 680, part);
      devant = entre(devant, -360, part);
    }
    const vite = borne((Math.hypot(P.vx, P.vy) - 120) / 220, 0, 1);
    vh *= 1 + 0.35 * vite;
    const w = (vh * r.vw0) / r.vh0,
      tombe = borne(P.vy / 300, 0, 1);
    viser(r, k, {
      x: P.x + P.f * w * 0.07 + P.vx * 0.12 + devant,
      y:
        P.y -
        vh * (entre(0.12, -0.02, tombe) + 0.13 * leve - 0.1 * part) -
        14 +
        (P.mode === 'echelle' || P.mode === 'corde' ? vh * 0.12 : 0),
      vh,
      vif: entre(0.05, 0.12, vite),
      /* en reculant, on voit toujours le phare et elle : la carte glisse avec elle vers le large */
      tout: ensemble(P.x),
    });
  };
}

/* ── LES CHOSES DES HOMMES ── */
const c = (couleur, l, x, y) => eclaire(couleur, lueur(l, x, y));
export function echelleDeFer(q, l, t, corde) {
  const n = Math.round((q.y1 - q.y0) / 6.5),
    [A, B] = corde ? ['#a8834c', '#8d6f4a'] : ['#7d4a3c', '#54303a'],
    bouge = y => (corde ? Math.sin(t * 0.8 + y * 0.01) * 1.6 * ((y - q.y0) / (q.y1 - q.y0)) : 0);
  for (let i = 0; i <= n; i++) {
    const y = q.y0 - 4 + ((q.y1 - q.y0 + 4) * i) / n,
      x = q.x + bouge(y),
      z = q.y0 - 4 + ((q.y1 - q.y0 + 4) * (i + 1)) / n,
      u = q.x + bouge(z);
    if (i === n) break; // les montants s'arrêtent là : un barreau de plus serait dans le vide
    trait(c(B, l, x, y), x - 4.6, y + 2, 0.55, x + 4.6, y + 2, 0.55);
    for (const s of [-1, 1]) trait(c(A, l, x, y), x + s * 4.6, y, 0.75, u + s * 4.6, z, 0.75);
  }
  if (!corde) for (const s of [-1, 1]) trait(c(A, l, q.x, q.y0), q.x + s * 4.6, q.y0 - 3, 0.7, q.x + s * 4.6 - 6, q.y0 - 9, 0.7);
}
/* le filet de pêche : des mailles en losange, des flotteurs */
function filet(q, l, t) {
  const h = 9,
    n = Math.round((q.y1 - q.y0) / h),
    P = (i, j) => {
      const k = j / n;
      return [q.x - 11 + i * 5.5 + Math.sin(t * 0.7 + j * 0.5) * 1.2 * k + Math.sin(i * 2 + j) * 0.6, q.y0 - 2 + j * h];
    };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < 4; i++) {
      const [a, b, d, f] = [P(i, j), P(i + 1, j + 1), P(i + 1, j), P(i, j + 1)],
        k = c('#8fa08a', l, a[0], a[1]);
      trait(k, ...a, 0.32, ...b, 0.32);
      trait(k, ...d, 0.32, ...f, 0.32);
    }
  for (let i = 0; i < 5; i++) {
    const [x, y] = P(i % 5, 0);
    rond(c(i % 2 ? '#d9683f' : '#e0b05a', l, x, y), x, y - 1, 1.8, 1.8, 1, 8);
  }
}
/* un fanal de bateau : du laiton, une flamme à l'abri du verre. Autour de (x, y). */
function verre(x, y, feu) {
  trait('#7d5a2c', x, y - 11, 0.4, x, y - 7, 0.4);
  poly('#c9954a', [x - 2.4, y - 5, x, y - 7.6, x + 2.4, y - 5]);
  rect(feu ? '#ffb454' : '#22344c', x - 2.2, y - 5, 4.4, 7);
  if (feu) {
    const w = Math.sin(x + performance.now() * 0.012) * 0.3;
    poly('#fff0b8', [x - 1.1, y + 1.6, x - 0.9 + w, y - 1.4, x + w, y - 3.6, x + 0.9 + w, y - 1.2, x + 1.1, y + 1.6]);
  }
  for (const u of [-2.4, 0, 2.4]) trait('#7d5a2c', x + u, y - 5, 0.25, x + u, y + 2, 0.25);
  rect('#c9954a', x - 2.8, y + 1.8, 5.6, 1.5);
}
const eclat = t => t.feu && lumiere(() => halo('#ffb454', t.x, t.y - 1, 26, 0.5, 5));
/* sur sa potence */
export const fanal = t => g => {
  const avant = T.g,
    { x, y } = t;
  T.g = g;
  /* pied: null : ce qui le porte est peint ailleurs */
  if (t.pied !== null) {
    trait('#54303a', x - 9.2, y + (t.pied || 38), 0.9, x - 8, y - 11, 0.8);
    trait('#54303a', x - 8.4, y - 10.6, 0.7, x + 0.4, y - 11, 0.6);
  }
  verre(x, y, t.feu);
  eclat(t);
  T.g = avant;
};
/* hissé au bout d'une corde : il est un peu plus gros, et il se balance avec elle */
export const fanalPendu = t => g => {
  const avant = T.g;
  T.g = g;
  placer(t.b.x, t.b.y, 1.5, t.b.a, () => verre(0, 1.4, t.feu));
  eclat(t);
  T.g = avant;
};
/* le mât d'un grand voilier, coincé en travers ; les poulies pendent à des cordages */
function mat(l) {
  const { y, x0, x1, a, b } = MAT,
    v = y - 16;
  const [g, d] = [x0 - 30, x1 + 20],
    haut = u => v + 5 - (12 * (u - g)) / (d - g);
  trait(c('#4a3040', l, x0, v), g, haut(g), 3.4, d, haut(d), 2.4);
  for (let u = g + 4; u < d - 8; u += 28)
    trait(c('#7a5648', l, u, v), u, haut(u) - 1.4, 1, Math.min(u + 26, d), haut(u + 26) - 1.4, 0.9);
  for (const u of [a + 7, b - 7]) {
    trait(c('#a8834c', l, u, y), u, v - 4, 1.1, u, y - 6, 1);
    poly(c('#5a3f38', l, u, y), [u - 4, y - 8, u + 4, y - 8, u + 5.4, y + 2, u, y + 8, u - 5.4, y + 2]);
    rond(c('#c9954a', l, u, y), u, y, 4.6, 4.6, 1, 12);
    rond(c('#7d5a2c', l, u, y), u, y, 1.5, 1.5, 1, 8);
  }
  for (const u of [a + 7, b - 7, x1 + 8])
    for (const s of [-1, 1]) trait(c('#a8834c', l, u, v), u + s * 1.6, v - 6, 0.7, u + s * 1.6, v + 2, 0.7);
}
/* le mât d'en face : ce qui reste d'un autre bateau, planté tout droit ; une vergue courte porte la poulie */
function matDuFanal(l) {
  const { x, r, haut } = DRISSE,
    y0 = CHENAL.rive + 16,
    y1 = haut - 34,
    m = x - r - 6;
  for (let y = y0; y > y1; y -= 12) {
    const w = k => 3.6 - (1.5 * (y0 - k)) / (y0 - y1);
    trait(c('#4a3040', l, m, y), m, y, w(y), m, y - 12.4, w(y - 12));
    trait(c('#7a5648', l, m, y), m - 1, y, w(y) * 0.45, m - 1, y - 12.4, w(y - 12) * 0.45);
  }
  trait(c('#5e3c48', l, x, haut), m - 22, haut - 15, 1.1, x + 14, haut - 11, 1);
  for (const y of [haut - 2, y0 - 46]) trait(c('#a8834c', l, m, y), m - 3, y - 14, 0.8, m + 3, y - 12, 0.8);
  trait(c('#a8834c', l, x, haut), x, haut - 11, 0.6, x, haut - 5, 0.6);
  rond(c('#c9954a', l, x, haut), x, haut, r - 1, r - 1, 1, 12);
  rond(c('#7d5a2c', l, x, haut), x, haut, 1.6, 1.6, 1, 8);
}
/* le pieu de notre rive, où la drisse est amarrée : du bois rond, cerclé, usé par les cordes */
function pieuDeLaRive(l) {
  const { pieu: x, noeud: y } = DRISSE,
    y1 = CHENAL.rive + 16,
    n = 5,
    R = 6.4;
  for (let i = 0; i < n; i++) {
    const a = x + R * entre(-1, 1, i / n),
      b = x + R * entre(-1, 1, (i + 1) / n);
    poly(c(['#9a6c54', '#8a5f4c', '#744e44', '#5e403e', '#4a3038'][i], l, (a + b) / 2, y), [
      a,
      y - 12,
      b + 0.3,
      y - 12,
      b + 0.3,
      y1,
      a,
      y1,
    ]);
  }
  poly(c('#c49a76', l, x, y), [x - R - 0.5, y - 10.6, x - R + 1.6, y - 13, x + R - 1.6, y - 13, x + R + 0.5, y - 10.6]);
  for (const v of [-2.2, 0, 2.2]) trait(c('#c8a468', l, x, y), x - R - 0.6, y + v, 0.9, x + R + 0.6, y + v + 0.7, 0.9);
}

/* L'épave, de près : un vieux cotre couché. Sa coque est bordée de virures qui se rejoignent aux deux bouts, sa voile est encore gonflée de sa dernière brise. Tout se dit dans ses mesures à lui, avant qu'on le couche. */
const QUILLE = [
  -9, -2.6, -8.5, -0.7, -7.6, 0.8, -6.4, 1.8, -5, 2.6, -2, 2.6, 1, 2.6, 4, 2.6, 5.6, 1.9, 7, 1.2, 8.2, -0.9, 9.4, -3.4,
];
const surLaCoque = (u, k) => {
  const n = QUILLE.length / 2 - 1,
    i = Math.min(n - 1, Math.floor(u * n)),
    f = u * n - i,
    X = entre(QUILLE[i * 2], QUILLE[i * 2 + 2], f),
    Y = entre(QUILLE[i * 2 + 1], QUILLE[i * 2 + 3], f),
    x = entre(-9, 9.4, u);
  return [entre(x, X, k), entre(entre(-2.6, -3.4, u), Y, k)];
};
function epaveDePres(l, t, a) {
  if (a <= 0) return;
  const F = (q, p, k = 1) => {
      const s = surLEpave(p);
      let [x, y] = [0, 0];
      for (let i = 0; i < s.length; i += 2) {
        x += (s[i] * 2) / s.length;
        y += (s[i + 1] * 2) / s.length;
      }
      poly(c(q, l, x, y), s, a * k);
    },
    /* un espar : rond, donc un côté clair et un côté sombre */
    espar = (x, y, w, u, v, z, clair, sombre) => {
      const d = Math.hypot(u - x, v - y),
        [n, m] = [(v - y) / d, (x - u) / d],
        N = Math.max(1, Math.round(d / 2.4));
      for (let i = 0; i < N; i++) {
        const [p, q] = [i / N, (i + 1) / N],
          A = k => [entre(x, u, k), entre(y, v, k), entre(w, z, k)],
          [b, e] = [A(p), A(q)];
        F(sombre, [
          b[0] - n * b[2],
          b[1] - m * b[2],
          e[0] - n * e[2],
          e[1] - m * e[2],
          e[0] + n * e[2],
          e[1] + m * e[2],
          b[0] + n * b[2],
          b[1] + m * b[2],
        ]);
        F(clair, [
          b[0] - n * b[2] * 0.2,
          b[1] - m * b[2] * 0.2,
          e[0] - n * e[2] * 0.2,
          e[1] - m * e[2] * 0.2,
          e[0] + n * e[2],
          e[1] + m * e[2],
          b[0] + n * b[2],
          b[1] + m * b[2],
        ]);
      }
    };
  /* le gréement qui est derrière : le beaupré, la petite voile en loques, les haubans du fond */
  espar(6.4, -3, 0.2, 12.4, -6.4, 0.08, '#a8714e', '#5a3a46');
  toile([-0.4, -15.2, -6.2, -5.2, -0.4, -4.4], F, ['#8d6f98', '#7a5c88', '#684b78', '#563c68'], 7, 3);
  F('#120c22', [-3.2, -6.6, -2.2, -9.4, -1.3, -7.4, -1.9, -5.6]);
  for (const [u, v] of [
    [-4.4, -2.75],
    [4.6, -3.1],
  ])
    espar(0.28, -13.4, 0.035, u, v, 0.05, '#8d7a86', '#4a3850');
  /* la coque : sept virures ; le plat-bord clair, une bande peinte, puis le noir des œuvres vives */
  const V = [0, 0.09, 0.22, 0.36, 0.52, 0.68, 0.84, 1],
    TONS = ['#c98f6e', '#c25a48', '#b04c44', '#93414a', '#5c3a5a', '#4a3152', '#382746'],
    N = 24;
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < N; i++) {
      const [u, v] = [i / N, (i + 1) / N],
        [p, q] = [V[j], V[j + 1]],
        /* une planche court sur plusieurs couples ; sa voisine du dessous ne finit pas au même endroit */
        bout = Math.floor((i + ((j * 5) % 7)) / 6),
        ombre = 0.1 * j * 0.6 + 0.3 * Math.max(0, u - 0.55) + 0.12 * hasard(bout, j + 3);
      F(melange(TONS[j], '#140d24', ombre), [
        ...surLaCoque(u, p),
        ...surLaCoque(v, p),
        ...surLaCoque(v, q + 0.012),
        ...surLaCoque(u, q + 0.012),
      ]);
      /* le jour entre deux virures, et le bout des planches */
      if (j)
        F('#140d24', [...surLaCoque(u, p), ...surLaCoque(v, p), ...surLaCoque(v, p + 0.014), ...surLaCoque(u, p + 0.014)], 0.75);
      if ((i + ((j * 5) % 7)) % 6 === 0 && j)
        F('#140d24', [...surLaCoque(u, p), ...surLaCoque(u + 0.003, p), ...surLaCoque(u + 0.003, q), ...surLaCoque(u, q)], 0.7);
    }
  /* la brèche : les bordés ont cédé, on voit les membrures */
  const bord = [
      0.3, 0.3, 0.345, 0.2, 0.385, 0.27, 0.43, 0.17, 0.47, 0.3, 0.52, 0.27, 0.5, 0.5, 0.535, 0.66, 0.46, 0.72, 0.43, 0.9, 0.38,
      0.75, 0.325, 0.8, 0.335, 0.56, 0.285, 0.48,
    ],
    trou = [];
  for (let i = 0; i < bord.length; i += 2) trou.push(...surLaCoque(bord[i], bord[i + 1]));
  F('#0d0818', trou);
  dans(surLEpave(trou), () => {
    for (const u of [0.35, 0.41, 0.47]) {
      const L = [0, 1, 2, 3, 4].map(i => surLaCoque(u + 0.012 * Math.sin(i * 0.8), 0.1 + i * 0.22));
      for (let i = 1; i < 5; i++) espar(...L[i - 1], 0.17, ...L[i], 0.17, '#a8714e', '#5a3a46');
    }
  });
  for (let i = 0; i + 3 < trou.length; i += 2)
    if (hasard(i, 21) < 0.6)
      F('#d8a078', [
        trou[i],
        trou[i + 1],
        trou[i + 2],
        trou[i + 3],
        entre(trou[i], trou[i + 2], 0.5),
        entre(trou[i + 1], trou[i + 3], 0.5) + 0.16,
      ]);
  /* des coquillages, sous la flottaison */
  for (let i = 0; i < 26; i++) {
    const [x, y] = surLaCoque(0.08 + 0.8 * hasard(i, 31), 0.62 + 0.34 * hasard(i, 32)),
      r = 0.05 + 0.08 * hasard(i, 33);
    F('#b9a4b4', [x - r, y + r * 0.7, x - r * 0.4, y - r * 0.8, x + r * 0.5, y - r * 0.8, x + r, y + r * 0.7]);
  }
  /* le pont : le plat-bord, sa lisse sur ses chandeliers */
  F('#e8c0a0', [-9.1, -2.66, 9.5, -3.48, 9.44, -3.26, -9, -2.44]);
  /* le rouf : une façade de planches, un hublot où brûle encore quelque chose, et son toit */
  const R = (u, v) => [entre(entre(5, 4.9, v), entre(8, 8.1, v), u), entre(entre(-4.7, -4.8, u), entre(-3.1, -3.2, u), v)];
  for (let i = 0; i < 6; i++)
    F(melange(i % 2 ? '#a8604e' : '#985245', '#140d24', 0.08 + i * 0.07), [
      ...R(i / 6, 0),
      ...R((i + 1) / 6, 0),
      ...R((i + 1) / 6, 1),
      ...R(i / 6, 1),
    ]);
  const rondDuRouf = r => {
    const p = [],
      [x, y] = R(0.32, 0.46);
    for (let i = 0; i < 12; i++) p.push(x + Math.cos((i / 12) * TAU) * r, y + Math.sin((i / 12) * TAU) * r);
    return p;
  };
  F('#d9a04a', rondDuRouf(0.42));
  F('#ffcf86', rondDuRouf(0.31));
  F('#fff0c0', rondDuRouf(0.16));
  F('#5a3038', [...R(0.62, 0.16), ...R(0.88, 0.16), ...R(0.88, 1), ...R(0.62, 1)]);
  F('#7d4548', [...R(0.65, 0.22), ...R(0.85, 0.22), ...R(0.85, 0.94), ...R(0.65, 0.94)]);
  F('#f0c9a8', [4.6, -4.72, 8.4, -4.86, 8.3, -5.06, 4.8, -4.92]);
  F('#8a4a48', [4.6, -4.72, 8.4, -4.86, 8.4, -4.7, 4.6, -4.56]);
  /* le mât, sa grand-voile, et la bôme */
  espar(0.05, -2.8, 0.26, 0.34, -17.2, 0.12, '#c08a60', '#5e3c48');
  toile(VOILE, F, ['#f2dcd6', '#dcbcc6', '#bd98b2', '#94729a'], 9, 5);
  espar(0.6, -4.5, 0.13, 7.6, -5.86, 0.08, '#c08a60', '#5e3c48');
}
/* une voile : du sommet à la bôme, des laizes cousues ; le vent l'a creusée, la lune glisse dessus. L : le point du haut, celui de l'écoute, celui de l'amure */
function toile(L, F, tons, rangs, cols) {
  const [ax, ay, bx, by, cx, cy] = L,
    P = (i, j) => {
      const v = i / rangs,
        u = j / cols,
        creux = Math.sin(u * Math.PI) * Math.sin(Math.min(1, v * 1.1) * Math.PI) * 0.25,
        g = [entre(ax, cx, v), entre(ay, cy, v)],
        d = [entre(ax, bx, v), entre(ay, by, v)];
      return [entre(g[0], d[0], u), entre(g[1], d[1], u) + creux];
    };
  for (let i = 0; i < rangs; i++)
    for (let j = 0; j < cols; j++) {
      /* le creux de la voile : clair au guindant, sombre où elle se creuse, un peu de lune qui revient à la chute */
      const u = (j + 0.5) / cols,
        e =
          borne(0.12 + 2.1 * u * (1.15 - u) + 0.16 * (i / rangs) + (hasard(i, j + 60) - 0.5) * 0.1, 0, 0.999) * (tons.length - 1),
        k = Math.floor(e),
        t0 = melange(tons[k], tons[k + 1], e - k),
        [p, q, r, s] = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)];
      F(t0, [...p, ...q, ...r]);
      F(melange(t0, '#241638', 0.09), [...p, ...r, ...s]);
    }
  /* les coutures, et la ralingue tout autour */
  for (let i = 1; i < rangs; i++)
    for (let j = 0; j < cols; j++) {
      const [p, q] = [P(i, j), P(i, j + 1)];
      F('#241638', [...p, ...q, q[0], q[1] + 0.05, p[0], p[1] + 0.05], 0.35);
    }
  F(tons[0], [ax, ay, bx, by, bx - 0.05, by + 0.14, ax, ay + 0.24]);
}

/* des filets d'eau courent encore dans le toboggan */
function ruisseau(r, l, t) {
  const G = GLISSIERE;
  for (let i = 0; i + 3 < G.length; i += 2) {
    const [x, y, u, v] = G.slice(i, i + 4);
    if (Math.max(y, v) < r.cy || Math.min(y, v) > r.cy + r.vh) continue;
    trait(c('#5f93a6', l, x, y), x, y, 1.1, u, v, 1.1, 0.75);
    for (let k = 0; k < 3; k++) {
      const q = (t * 1.7 + k / 3 + i * 0.37) % 1,
        z = Math.min(1, q + 0.2);
      trait('#d6eef0', entre(x, u, q), entre(y, v, q) - 0.4, 0.5, entre(x, u, z), entre(y, v, z) - 0.4, 0.1, 0.6);
    }
  }
}

/* ce que la lanterne éclaire, devant le phare : ses murs, le palier, l'escalier */
const FACADE = [
  ...duPhare([-6.4, -2.6, -5.8, -9, -4.7, -9, -4, -18, 4, -18, 4.7, -9, 5.8, -9]),
  X0 + demiPhare((PARVIS.y - Y0) / K) * K,
  PARVIS.y,
  PARVIS.x1,
  PARVIS.y,
  ...BORD.slice(0, 2),
  334,
  196,
  270,
  180,
];
const enVue = (r, x0, y0, x1, y1) => x1 > r.cx && x0 < r.cx + r.vw && y1 > r.cy && y0 < r.cy + r.vh;
/* ce qui est planté au fond : [où, son épaisseur] */
const PLANTES = [
  [DRISSE.pieu, 6.4],
  [DRISSE.x - DRISSE.r - 6, 4.4],
  ...FANAUX.filter(q => q[0] > 1700).map(q => [q[0] - 9, 2.4]),
];
/* ce que la mer a laissé, rang par rang jusqu'à l'horizon : la forêt d'algues, puis la file de pieux qui va au clocher. En mètres. */
const LAISSES = [...foret(119, 32), ...algues(126, 21, 16), ...chenal(150)].filter(q => q.z > PLAN);
/* ── derrière elle ── */
export function derriere(e, r, m) {
  const t = m.t,
    l = m.lampe;
  T.nuit = 0;
  /* quand la mer revient, on la voit comme dans le film ; et ce qui est dessous, par le dedans */
  const { maree, decor } = e.suite,
    posees = L => L.map(q => ({ z: q.z, dessin: oe => q.dessin(oe, l, t, r) })),
    seches = posees([...LAISSES, ...decor.loin]);
  deuxEaux(r, maree.y, t, dessous =>
    dessous
      ? horizon(r, t, [...seches, ...posees(decor.sousLaMer)], 0, { lampe: l })
      : horizon(r, t, seches, 0, { lampe: l, eau: maree.y == null ? undefined : (Y0 - maree.y) / K }),
  );
  creux(r, l);
  /* le mât est coincé dans la montagne : il en sort, donc la roche, le filet et elle passent devant lui */
  if (enVue(r, MAT.x0 - 40, MAT.y - 40, MAT.x1 + 40, MAT.y + 20)) mat(l);
  if (enVue(r, DRISSE.x - 40, DRISSE.haut - 40, DRISSE.x + 40, CHENAL.rive)) matDuFanal(l);
  if (enVue(r, DRISSE.pieu - 10, DRISSE.noeud - 20, DRISSE.pieu + 10, CHENAL.rive)) pieuDeLaRive(l);
}
/* ── la roche, devant l'eau qu'elle retient, et tout ce qui tient à elle ── */
export function roches(e, r, m) {
  const t = m.t,
    l = m.lampe;
  montagneDePres(r, l, t);
  if (enVue(r, -60, -680, 480, 270)) dehors(r, t, e.porte > 0.5);
  if (enVue(r, 970, 1530, 1670, 2290)) {
    dansLImage(r, () => epave(camera(r)));
    epaveDePres(l, t, borne((1500 - r.vh) / 600, 0, 1));
  }
  ruisseau(r, l, t);
  if (l.y < 330) dans(FACADE, () => rayonner(l, t));
  else if (l.x > 1130 && l.y < 2300)
    dans(surLEpave([...VOILE.slice(0, 4), 9.4, -3.4, 7, 1.2, 4, 2.6, -5, 2.6, -7.6, 0.8, -9, -2.6]), () => rayonner(l, t));
  const vu = (...q) => enVue(r, ...q);
  const [amarrage, peche, poupe, rive] = ECHELLES;
  if (vu(amarrage.x - 20, amarrage.y0 - 20, amarrage.x + 20, amarrage.y1)) echelleDeFer(amarrage, l, t, 0);
  if (vu(peche.x - 20, peche.y0, peche.x + 20, peche.y1)) filet(peche, l, t);
  if (vu(rive.x - 20, rive.y0, rive.x + 20, rive.y1)) filet(rive, l, t);
  if (vu(3130, 1900, 3360, 2200)) e.geante.dessiner(T.g, 0);
  e.suite.decor.roches(r);
  /* le pied de ce qui est planté dans le sable */
  for (const [x, large] of PLANTES) if (vu(x - 30, 1980, x + 30, 2300)) enfouir(l, x, solDuFond, large);
  if (vu(poupe.x - 20, poupe.y0, poupe.x + 20, poupe.y1)) echelleDeFer(poupe, l, t, 1);
  devantElle(r, t, { lampe: m.lampe });
  if (r.vh > 700) carteDeLaLanterne(r, l);
}
export function devant(e, r, m) {
  const l = m.lampe;
  if (enVue(r, 3130, 1900, 3360, 2200)) e.geante.dessiner(T.g, 1);
  e.suite.decor.devant(r);
  if (l.lum > 0.02) lumiere(() => halo('#ffb454', l.x, l.y, 40, 0.26 * l.lum, 5));
}
/* de quelle lumière elle est éclairée : la lune, bleue et faible ; le rayon, clair et froid ; la lanterne, quand elle est près. rayon(x, y) : ce qu'il éclaire, de 0 à 1, là où il y en a un. Par paliers, pour que sa tête ne soit pas repeinte à chaque image. */
const tons = new Map();
export function teinte(m, rayon = () => 0) {
  return (x, y) => {
    const l = m.lampe,
      k = Math.round(6 * l.lum * borne(1.15 - Math.hypot(l.x - x, l.y - y) / 95, 0, 1)) / 6,
      froid = Math.round(6 * rayon(x, y)) / 6,
      cle = k * 60 + froid * 6;
    let f = tons.get(cle);
    if (!f) {
      const L = [0.5, 0.56, 0.82].map((v, i) => entre(entre(v, [0.92, 1, 0.98][i], froid), [1, 0.95, 0.88][i], k)),
        vus = new Map();
      f = q => {
        let v = vus.get(q);
        if (!v) {
          const n = parseInt(q.length === 4 ? [...q.slice(1)].map(z => z + z).join('') : q.slice(1), 16);
          v =
            '#' +
            [n >> 16, (n >> 8) & 255, n & 255]
              .map((z, i) =>
                Math.round(z * L[i])
                  .toString(16)
                  .padStart(2, '0'),
              )
              .join('');
          vus.set(q, v);
        }
        return v;
      };
      tons.set(cle, f);
    }
    return f;
  };
}
