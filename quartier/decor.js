/* ═════════════ LE QUARTIER, CE QU'ON VOIT ═════════════ (maquette)
   Rue par rue, de la plus lointaine à la plus proche : ses façades et leurs passages, son sol, ce qui la barre, ce qui y vit. Les maisons sont celles des vieilles rues (decors/toile.js). */
import { fanal, teinte } from '../descente/decor.js';
import { LARGE, passage, terrasse } from '../decors/passages.js';
import { STYLES } from '../decors/styles.js';
import { barre, boite, clocher, maison, sombre, toile, toits, tonneau } from '../decors/toile.js';
import { T, borne, doux, entre, halo, hasard, lumiere, placer, polys, trait } from '../film/dessin.js';
import { rayonner } from '../monde/clarte.js';
import { camera, carteDeLaLanterne, dansLImage, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { CITERNE, ETAGE, FENTE, PASSAGES, PLANCHE, QUAI, RUES, SOURCE, X, Y } from './plan.js';

const ROSE = '#cf8c80',
  BLEU = '#7f92bc',
  CREME = '#e2c6a4',
  MAUVE = '#a88cb4',
  BRIQUE = '#b9695a',
  VOLET = ['#4f6f98', '#8a4a55', '#587a68'],
  PORTES = ['#5a4460', '#7a4450', '#4c6a8c', '#587a68', '#4f3a4c'],
  MUR = '#6d5a74', // une maison qu'on voit en coupe
  BOIS = '#9a6a4c';
/* des maisons côte à côte : [de, à, haut du mur, toit, couleur, pignon, allumée, de combien elle est plus haute que la rue] ; leurs portes et leurs fenêtres se rangent toutes seules */
const rangee = (y, L, cle0) =>
  L.map(([x0, x1, h, t, c, pignon = 0, feu = 0, plus = 0], i) => {
    const l = x1 - x0,
      cle = cle0 + i * 7,
      volets = hasard(cle, 1) < 0.6 ? VOLET[i % 3] : 0,
      etages = [];
    for (let v = 3.5; v < h - 1.6; v += 2.7)
      for (const u of l > 4.6 ? [0.24, 0.5, 0.76] : l > 3 ? [0.28, 0.72] : [0.5])
        etages.push([u, v, 0.84, 1.3, volets, feu && v < 4 && u < 0.4 ? 1 : 0]);
    return {
      ...{ x0, x1, y: y + plus, h, t, c, cle },
      ...(pignon ? { pignon: 1, poutres: hasard(cle, 4) < 0.6 ? 1 : 0 } : { cheminee: 0.2 + 0.6 * hasard(cle, 2), penche: 0 }),
      ...(l > 3.2 ? { porte: [0.3, 1.2, 2.3, PORTES[i % 5]] } : {}),
      fen: [...(l > 4.4 ? [[0.72, 1.3, 1, 1.1, volets]] : []), ...etages],
    };
  });
const FACADES = [
  rangee(
    0,
    [
      [-14, -8, 6.6, 2.4, MAUVE],
      [-8, -2.2, 5.8, 3.4, BLEU, 1],
      [-2.2, 3.4, 6.4, 2.4, CREME],
      [3.4, 8.6, 5.6, 3.6, ROSE, 1],
      [8.6, 13.6, 8.7, 2.4, MAUVE],
      [16.2, 20.3, 8.7, 2.6, CREME],
      [22.9, 26.4, 8.4, 2.2, BLEU],
      [29, 31.4, 7.2, 2, BRIQUE],
      [34, 37.4, 7.6, 2.4, CREME],
      [40, 45.2, 7.4, 3.4, MAUVE, 1],
      [45.2, 50.6, 5.6, 2.4, ROSE, 0, 0, 3.75],
      [50.6, 56.2, 5.4, 3.4, BLEU, 1, 0, 3.75],
      [56.2, 62, 5.8, 2.4, CREME, 0, 0, 3.75],
      /* là où elle n'ira pas, la ville continue : on la voit en reculant */
      [62, 67.4, 5.2, 3.6, MAUVE, 1, 0, 3.75],
      [67.4, 73, 6.4, 2.4, BRIQUE, 0, 0, 3.75],
      [73, 78.4, 5.4, 3.4, CREME, 1, 0, 3.75],
      [78.4, 84.2, 5.8, 2.6, BLEU, 0, 0, 3.75],
      [84.2, 90, 5.4, 3.4, ROSE, 1, 0, 3.75],
      [90, 96, 6.2, 2.4, MAUVE, 0, 0, 3.75],
      [96, 101.6, 5.4, 3.4, CREME, 1, 0, 3.75],
      [101.6, 107.4, 5.8, 2.4, BRIQUE, 0, 0, 3.75],
      [107.4, 113, 5.4, 3.4, BLEU, 1, 0, 3.75],
      [113, 118.4, 6.2, 2.4, MAUVE, 0, 0, 3.75],
    ],
    3,
  ),
  rangee(
    ETAGE,
    [
      [-2, 4, 6, 2.4, BRIQUE],
      [4, 9.6, 5.6, 3.4, CREME, 1],
      [9.6, 15, 6.4, 2.4, BLEU],
      [15, 20.4, 5.6, 3.6, ROSE, 1, 1],
      [20.4, 24, 7.6, 2.2, MAUVE],
      [24, 27.5, 8.4, 2.4, CREME],
      [29.9, 34.6, 8.4, 2.4, BRIQUE],
      [34.6, 40, 6, 3.6, BLEU, 1],
      [40, 45.6, 6.4, 2.4, MAUVE],
      [45.6, 51, 5.6, 3.4, CREME, 1],
    ],
    41,
  ),
  rangee(
    2 * ETAGE,
    [
      [4, 10, 5.8, 2.4, MAUVE],
      [10, 15.8, 5.4, 3.6, CREME, 1],
      [15.8, 21.6, 6.2, 2.4, ROSE],
      [21.6, 26.8, 5.4, 3.4, BLEU, 1],
      [26.8, 32.4, 6.2, 2.4, BRIQUE, 0, 1],
      [32.4, 38, 5.6, 3.6, CREME, 1],
      [38, 43.4, 6.4, 2.4, MAUVE],
      [43.4, 49, 5.4, 3.4, ROSE, 1],
      [49, 55, 6, 2.4, BLEU],
    ],
    77,
  ),
];

/* un mur en coupe : sa masse, deux ou trois pierres, l'arête que la lune prend */
function coupe(d, [x0, y0, x1, , , y1]) {
  if (!d.voit(x0 - 1, x1 + 1)) return;
  d.p(MUR, boite(x0, y0, x1, y1));
  for (let v = y0 + 0.3, i = 0; v < y1 - 0.5; v += 0.62, i++) {
    const a = entre(x0, x1, 0.12 + 0.3 * hasard(i, x0 * 3)),
      b = Math.min(x1 - 0.08, a + (x1 - x0) * (0.35 + 0.3 * hasard(i, x0 * 5)));
    d.p(sombre(MUR, 0.14), boite(a, v, b, v + 0.42));
  }
  d.p('#a994ac', boite(x0, y0, x0 + 0.05, y1), 0.7);
  d.p(sombre(MUR, 0.4), boite(x1 - 0.06, y0, x1, y1));
  /* son chaperon : une pierre plate qui déborde un peu */
  d.p(sombre(MUR, 0.3), boite(x0 - 0.12, y1 - 0.3, x1 + 0.12, y1 - 0.2));
  d.p('#9a86a0', boite(x0 - 0.12, y1 - 0.2, x1 + 0.12, y1));
  d.p('#c4b0b8', boite(x0 - 0.12, y1 - 0.07, x1 + 0.12, y1));
}
/* un auvent : trois planches et leurs équerres */
function auvent(d, [x0, y0, x1, , , y1]) {
  d.p(sombre(BOIS, 0.2), boite(x0, y0, x1, y1));
  d.p(BOIS, boite(x0, y1 - 0.1, x1, y1));
  for (let u = x0 + 0.5; u < x1; u += 1.1) d.p(sombre(BOIS, 0.45), boite(u, y0, u + 0.04, y1 - 0.1));
}
/* un échafaudage : ses perches, ses croix, et le plancher où elle marche */
function echafaudage(d, [a, b, h], sol, haut) {
  const perche = sombre(BOIS, 0.34),
    n = Math.max(1, Math.round((b - a) / 2.8));
  for (let i = 0; i <= n; i++) {
    const u = entre(a + 0.16, b - 0.16, i / n);
    d.p(perche, barre(u, sol, u + 0.06 * (hasard(i, 3) - 0.5), haut, 0.13));
    if (i < n) {
      const w = entre(a + 0.16, b - 0.16, (i + 1) / n);
      d.p(sombre(BOIS, 0.48), i % 2 ? barre(u, h, w, sol + 0.4, 0.08) : barre(u, sol + 0.4, w, h, 0.08));
      if (haut > h + 1) d.p(sombre(BOIS, 0.42), barre(u, h + 1, w, h + 1.02, 0.07));
    }
  }
  d.p(sombre(BOIS, 0.3), boite(a, h - PLANCHE, b, h));
  d.p(BOIS, boite(a, h - 0.1, b, h));
  for (let u = a + 0.9, i = 0; u < b; u += 1.3 + 0.5 * hasard(i++, 9)) d.p(sombre(BOIS, 0.5), boite(u, h - PLANCHE, u + 0.05, h));
}
/* la fente du quai : un trait entre deux pavés, qui descend dans la pierre ; puis elle s'ouvre, et elle en fait d'autres. k : de 0 à 1 */
const LEZARDES = [
    /* d'où elle part le long de la première, puis où elle va : [quand, x, y…] */
    [0, 0, 0, 0.05, -0.34, -0.07, -0.62, 0.03, -0.98, -0.04, -1.3],
    [0.15, -0.04, -0.4, -0.34, -0.62, -0.5, -0.98, -0.86, -1.2],
    [0.3, 0.02, -0.55, 0.4, -0.7, 0.56, -1.02, 0.95, -1.24],
    [0.45, 0, -1.2, 0.12, -1.6, -0.06, -2.1],
    [0.6, -0.4, -0.8, -0.8, -0.72, -1.05, -0.05],
    [0.7, 0.5, -0.9, 0.86, -0.72, 1.05, -0.05],
  ],
  SUR_LE_PAVE = [
    [0, 0, 0, 0.1, 0.3, -0.04, 0.62],
    [0.35, 0, 0.2, -0.5, 0.36, -0.95, 0.3],
    [0.5, 0.06, 0.32, 0.55, 0.42, 0.98, 0.34],
  ];
function fendre(d, k) {
  const { x } = FENTE;
  if (!d.voit(x - 2, x + 2)) return;
  /* une ligne brisée, large au départ, qui n'est longue que de ce qu'elle a déjà parcouru */
  const lezarde = ([debut, ...L], P) => {
    const f = borne((k - debut) / 0.35, debut ? 0 : 0.6, 1),
      n = L.length / 2 - 1,
      p = Array.from({ length: n + 1 }, (_, i) => [L[i * 2], L[i * 2 + 1]]);
    if (f <= 0) return;
    const l = (0.035 + 0.05 * k) * (debut ? 0.7 : 1),
      A = [],
      B = [];
    p.forEach(([u, v], i) => {
      const q = i / n;
      if (q > f + 0.001) return;
      A.push(...P(u - l * (1 - q / (f + 0.15)), v));
      B.unshift(...P(u + l * (1 - q / (f + 0.15)), v));
    });
    if (A.length > 2) d.p('#2a1f38', [...A, ...B]);
  };
  for (const L of LEZARDES) lezarde(L, (u, v) => [x + u, QUAI + v]);
  /* sur le pavé, elles filent vers les façades : ici v est une profondeur */
  for (const L of SUR_LE_PAVE) lezarde(L, (u, v) => d.a(RUES[0].z - LARGE[0] + v * (LARGE[0] + LARGE[1]), x + u, QUAI));
}
/* d'où l'eau sort : une pierre manque au pied du mur, et tout est mouillé dessous */
function source(d) {
  const { x, y } = SOURCE;
  if (!d.voit(x - 1, x + 1)) return;
  d.p('#2a1f38', [x - 0.01, y - 0.12, x + 0.42, y - 0.1, x + 0.46, y + 0.16, x - 0.01, y + 0.2]);
  d.p('#34504e', [x - 0.02, y - 0.1, x + 0.14, y - 0.1, x + 0.1, QUAI, x - 0.02, QUAI], 0.7);
}
/* une chaîne tendue d'un point à l'autre : ses maillons avancent avec ce qu'elle tire. tire : de combien de mètres */
const MAILLON = 0.2;
function chaine(d, [x0, y0, x1, y1], tire) {
  const l = Math.hypot(x1 - x0, y1 - y0),
    [u, v] = [(x1 - x0) / l, (y1 - y0) / l];
  if (!d.voit(Math.min(x0, x1) - 1, Math.max(x0, x1) + 1)) return;
  d.p('#2f2440', barre(x0, y0, x1, y1, 0.05));
  for (let s = (((tire % MAILLON) + MAILLON) % MAILLON) - MAILLON; s < l; s += MAILLON) {
    const [a, b] = [Math.max(0, s), Math.min(l, s + MAILLON * 0.6)];
    if (b > a) d.p('#9a8fb0', barre(x0 + u * a, y0 + v * a, x0 + u * b, y0 + v * b, 0.09));
  }
}
/* une poulie, qui tourne avec la chaîne */
function poulie(d, x, y, tire) {
  const r = 0.17,
    rond = (R, n, a = 0) =>
      Array.from({ length: n }, (_, i) => [
        x + R * Math.cos(a + (i * 2 * Math.PI) / n),
        y + R * Math.sin(a + (i * 2 * Math.PI) / n),
      ]).flat();
  d.p('#2f2440', rond(r + 0.05, 10));
  d.p('#7d6a80', rond(r, 10));
  d.p('#2f2440', rond(r * 0.62, 4, tire / r));
}
/* la herse, en haut de l'escalier : deux montants et une traverse, une grille entre eux, pendue à sa chaîne. leve : de combien de mètres ; loin : où sont les façades */
function herse(d, { de, a, haut }, sol, loin, leve) {
  if (!d.voit(de - 2, a + 2)) return;
  const milieu = (de + a) / 2,
    y = sol + leve,
    sommet = sol + 2 * haut + 0.5,
    n = 9,
    bois = sombre(BOIS, 0.34);
  /* de la traverse, la chaîne file au fond, et entre dans la maison par une lucarne : la rue haute est derrière */
  const [u, v] = d.a(loin, milieu - 0.5, sommet + 1.45);
  d.p('#2a1f38', boite(u - 0.24, v - 0.26, u + 0.24, v + 0.2));
  d.p('#7d6a80', boite(u - 0.3, v - 0.34, u + 0.3, v - 0.26));
  chaine(d, [milieu, sommet + 0.2, u, v], leve);
  chaine(d, [milieu, y + haut, milieu, sommet - 0.05], leve);
  for (let i = 1; i < n; i++) {
    const x = entre(de, a, i / n);
    d.p('#3a2f4c', [x - 0.05, y + 0.2, x, y + 0.02, x + 0.05, y + 0.2, x + 0.05, y + haut, x - 0.05, y + haut]);
    d.p('#8f84a8', [x - 0.05, y + 0.2, x - 0.02, y + 0.09, x - 0.02, y + haut, x - 0.05, y + haut], 0.8);
  }
  for (const v of [0.42, 1.0, 1.56, haut - 0.06]) {
    d.p('#3a2f4c', boite(de, y + v - 0.06, a, y + v + 0.05));
    d.p('#8f84a8', boite(de, y + v + 0.02, a, y + v + 0.05), 0.8);
  }
  for (const x of [de, a]) {
    d.p(bois, boite(x - 0.13, sol, x + 0.13, sommet + 0.1));
    d.p(sombre(BOIS, 0.1), boite(x - 0.13, sol, x - 0.07, sommet + 0.1));
    d.p(sombre(MUR, 0.3), boite(x - 0.24, sol, x + 0.24, sol + 0.34));
    d.p('#9a86a0', boite(x - 0.24, sol + 0.27, x + 0.24, sol + 0.34));
  }
  d.p(bois, boite(de - 0.3, sommet, a + 0.3, sommet + 0.24));
  d.p(sombre(BOIS, 0.1), boite(de - 0.3, sommet + 0.17, a + 0.3, sommet + 0.24));
  poulie(d, milieu, sommet + 0.12, leve);
}
/* la citerne : son mur du fond, plus sombre vers le bas, et la pierre qui en fait le tour */
function citerne(d) {
  const { bord, x0, x1, y, trop } = CITERNE;
  if (!d.voit(x0 - 2, x1 + 2)) return;
  d.p('#57475f', boite(x0, 0, x1, y));
  d.p('#4a3c54', boite(x0, 0, x1, y * 0.45));
  for (let v = 0.12, i = 0; v < y - 0.4; v += 0.46, i++)
    for (let u = x0 + 0.1 - 0.4 * (i % 2); u < x1; u += 0.95)
      d.p('#64536c', boite(Math.max(x0, u), v, Math.min(x1, u + 0.86), v + 0.37), 0.55);
  d.p('#9a86a0', boite(x0, y - 0.12, x1, y + 0.06));
  d.p('#c4b0b8', boite(x0, y, x1, y + 0.06));
  /* la margelle, percée de son trop-plein ; une coulée verte dessous */
  coupe(d, [bord, 0, x0, 0, x0, y]);
  d.p('#3a2c44', boite(bord, trop[0], x0, trop[1]));
  d.p('#34504e', [bord - 0.03, trop[0], bord + 0.1, trop[0], bord + 0.05, 0, bord - 0.03, 0], 0.7);
}
/* la grille de la bonde, au ras du pavé, devant l'eau qui s'y perd */
function grille(d) {
  const [a, b] = CITERNE.bonde,
    n = 4;
  if (!d.voit(a - 1, b + 1)) return;
  d.p('#2a1f38', boite(a - 0.05, -0.05, b + 0.05, 0));
  for (let i = 0; i < n; i++) d.p('#8b7790', boite(entre(a, b, (i + 0.22) / n), -0.05, entre(a, b, (i + 0.78) / n), 0));
}
/* un fanal au bout d'un long bras, au-dessus de l'eau. x, y : son pied, sur la margelle */
export const fanalSurLEau = (t, x, y) => g => {
  const avant = T.g,
    haut = t.y - 11;
  T.g = g;
  trait('#54303a', x, y, 1.1, x + 0.6, haut - 3, 0.9);
  trait('#54303a', x - 3, haut, 0.9, t.x + 2, haut, 0.6);
  trait('#54303a', x + 0.4, haut + 15, 0.6, x + 15, haut + 0.6, 0.5);
  T.g = avant;
  fanal({ ...t, pied: null })(g);
};
/* la gouttière percée : le chéneau qui ramasse l'eau du toit, et sa gueule de pierre. Elle passe devant l'eau : c'est d'elle que l'eau sort. */
const gargouille = (d, [x, , haut]) => {
  d.p('#4c4e78', boite(x - 2, haut - 0.02, x + 2, haut + 0.34));
  d.p('#6a6c9c', boite(x - 2, haut + 0.24, x + 2, haut + 0.34));
  d.p('#7d6a80', [x - 1, haut + 0.3, x - 0.86, haut - 0.22, x + 0.86, haut - 0.22, x + 1, haut + 0.3]);
  d.p('#9a86a0', boite(x - 1, haut + 0.2, x + 1, haut + 0.32));
  d.p('#3a2c44', boite(x - 0.7, haut - 0.22, x + 0.7, haut - 0.1));
};
/* la pluie, à cette distance : des traits fins, tous d'un seul geste */
const averse = (z, n, cle, a) => ({
  z,
  dessin(oe, l, t) {
    const s = oe.S(z),
      L = [],
      h = 200 + 60;
    for (let i = 0; i < n; i++) {
      const v = 5.2 + 1.6 * hasard(i, cle),
        x = (((hasard(i, cle + 1) * T.W * 1.2 - oe.x * s * 0.9) % (T.W * 1.2)) + T.W * 1.2) % (T.W * 1.2),
        y = ((hasard(i, cle + 2) * h + t * v * s * 1.5) % h) - 30,
        q = s * 0.34;
      L.push([x - 0.1, y, x + 0.12, y, x + 0.05, y + q, x - 0.05, y + q]);
    }
    const { g } = T,
      avant = g.globalAlpha;
    g.globalAlpha = a;
    polys('#a9c4dc', L);
    g.globalAlpha = avant;
  },
});

/* où tout se peint : dans les mesures du quartier */
const la = (z, peindre, o) => toile(STYLES[0], X, Y, z, peindre, o);
/* derrière les trois rues : les toits de la ville, le clocher, et la pluie */
export const LOINTAINS = [
  la(RUES[2].z + 26, d => {
    toits(d, -30, 84, u => 9 + 13 * Math.exp(-(((u - 26) / 28) ** 2)), 5, { l: 6, h: 5 });
    clocher(d, 31, 20, 12);
  }),
  la(RUES[2].z + 12, d => toits(d, -22, 74, u => 8 + 4 * Math.exp(-(((u - 24) / 24) ** 2)), 23, { l: 5.4, h: 5 })),
  averse(RUES[2].z + 9, 60, 11, 0.16),
  averse(RUES[1].z + 3, 60, 21, 0.2),
  averse(PLAN + 4, 60, 31, 0.22),
];
/* une rue : ses maisons, ses passages, son sol, ce qui la barre. coulisse : comme elle s'écarte ; ecart(a, b) : à combien de mètres elle est de ce qui va de a à b ; fissure() : où en est la fente du quai, levee() : de combien de mètres la herse est levée */
export function rue(i, { coulisse = null, fissure = () => 0, levee = () => 0, ecart } = {}) {
  const q = RUES[i],
    mur = q.z + LARGE[1],
    bord = q.z - LARGE[0],
    voisine = (k, x) => FACADES[i].find(h => h[k] === x);
  return [
    ...PASSAGES.filter(p => p.rue === i).flatMap(p =>
      passage(
        la,
        {
          a: p.de,
          b: p.a,
          bas: p.sols[0],
          haut: p.sols[1],
          pied: q.y,
          z: q.z,
          murs: [voisine('x1', p.de), voisine('x0', p.a)],
        },
        coulisse,
        ecart && ((a, b) => ecart(X + a, X + b)),
      ),
    ),
    ...FACADES[i].map(h => la(mur, (d, t) => maison(d, h, t), { coulisse, fixe: 1 })),
    la(
      mur - 0.1,
      d => {
        if (!i) [2.6, 30.3, 33.6, 42].forEach((x, k) => tonneau(d, x, q.y, 0.32 + 0.05 * (k % 2), k % 2 ? '#94664f' : undefined));
      },
      { coulisse },
    ),
    /* la chaîne du levier : elle court au bord de la rue haute, passe sur une poulie, et descend dans la rue d'en dessous ; là, elle tient la herse */
    ...(q.levier
      ? [
          la(
            bord,
            d => {
              const { de, a } = RUES[1].herse,
                x = (de + a) / 2;
              chaine(d, [q.levier, q.y + 0.1, x - 0.16, q.y + 0.1], levee());
              chaine(d, [x, q.y - 0.06, x, q.y - 4.4], levee());
              poulie(d, x - 0.16, q.y - 0.06, -levee());
            },
            { rang: q.z + 0.11 },
          ),
        ]
      : []),
    /* devant ce qui vit dans cette rue, derrière les murs des passages qui y mènent */
    ...(q.herse ? [la(bord, d => herse(d, q.herse, q.y, mur, levee()), { coulisse, rang: q.z + 0.045 })] : []),
    /* le sol, puis ce qui le barre */
    la(
      bord,
      d => {
        /* là où le sol monte d'un coup, on voit le côté de la marche, qui file vers les façades */
        q.sol.forEach(([a, , h, trou], k) => {
          const [, , bas, creux] = q.sol[k - 1] || [0, 0, h];
          if (trou || creux || h < bas + 0.5) return;
          const loin = d.a(mur, a, h);
          if (loin[0] < a) d.p('#5f4d66', [a, bas, a, h, ...loin, ...d.a(mur, a, bas)]);
        });
        for (const [a, b, h, trou, h1 = h] of q.sol.map(p => (p[3] === 2 ? [p[0], p[1], q.y] : p))) {
          if (!trou)
            terrasse(
              d,
              [[a, b]],
              u => entre(h, h1, (u - a) / (b - a)),
              mur,
              3 + i * 10 + a,
              (u, v) => u > a && v < b,
            );
          else {
            d.p('#3a2c44', boite(a, h, b, q.y));
            d.p('#7d6a80', boite(a - 0.02, -14, b + 0.02, h));
            d.p('#8b7790', boite(a, h - 0.1, b, h));
          }
        }
        if (q.fente) fendre(d, fissure());
      },
      { coulisse, rang: q.z + 0.12 },
    ),
    la(
      q.z,
      d => {
        q.planchers.forEach(p => echafaudage(d, p, q.y, p[2] + (i ? 1.4 : 4.6)));
        if (!i) citerne(d);
        q.murs.forEach(p => coupe(d, p));
        if (q.fente) source(d);
        q.toits.forEach(p => auvent(d, p));
      },
      { coulisse, rang: q.z + 0.1 },
    ),
    ...(i ? [] : [la(q.z, grille, { coulisse, rang: q.z + 0.04 })]),
    ...(q.rideau ? [la(q.z, d => gargouille(d, q.rideau), { coulisse, rang: q.z + 0.04 })] : []),
  ];
}

export function Decor(N, plans, { dx, cadre }) {
  const { m } = N;
  /* ce qui vit dans une rue : le moteur le peint, dans son repère, posé à sa distance */
  const vie = (i, coulisse) => ({
    z: RUES[i].z + 0.05,
    dessin(large, l, t, r) {
      const oe = coulisse ? coulisse(large, r) : large,
        { z } = RUES[i];
      if (z < oe.z + (oe.pres ?? 1)) return;
      const la = plans.rue === i && !plans.enRoute;
      placer(oe.X(X, z), oe.Y(Y, z), oe.S(z) / K, 0, () =>
        placer(-(enX(X) + dx(i)), -enY(-Y), 1, 0, () => {
          /* les feux de cette rue, sur ses murs */
          const [g, , d] = cadre[i];
          for (const q of m.torches) if (q.feu && q.x > g && q.x < d) rayonner({ x: q.x, y: q.y, lum: 0.8 }, t, 0.8);
          if (la) rayonner(m.lampe, t, 0.8);
          r.morceau(T.g, cadre[i], { teinte: m.sc.decor.teinte, ailleurs: () => !la }, r.scene.o);
          /* de loin, un feu n'est plus qu'un point : on le garde visible */
          if (r.vh > 400) {
            const e = r.vh / 200;
            for (const q of m.torches)
              if (q.feu && q.x > g && q.x < d)
                lumiere(() => halo('#ffb454', q.x, q.y, 11 * e, 0.6 * borne((r.vh - 400) / 100, 0, 1), 5));
          }
          if (la) {
            lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.24 * m.lampe.lum, 5));
            plans.signe();
          }
        }),
      );
    },
  });
  const levee = () => doux(N.e.herse, 0, 1) * RUES[1].herse.haut;
  const choses = [
      ...LOINTAINS,
      ...RUES.flatMap((_, i) => {
        const coulisse = i < RUES.length - 1 ? plans.coulisse(i) : null;
        return [...rue(i, { coulisse, fissure: () => N.e.fissure, levee, ecart: plans.ecart }), vie(i, coulisse)];
      }),
    ],
    pres = averse(PLAN - 4, 26, 41, 0.3),
    ici = f => (g, r) => dansLeCadre(g, r, () => f(r)),
    peinte = r => q => ({ z: q.z, dessin: oe => q.dessin(oe, m.lampe, m.t, r) });
  return {
    parMorceaux: 1,
    derriere: ici(r => {
      T.nuit = 0;
      horizon(r, m.t, [...choses, plans.figure(r, () => plans.enRoute)].map(peinte(r)), PLAN + 40, { lampe: m.lampe });
    }),
    devant: ici(r => {
      dansLImage(r, () => pres.dessin(camera(r), m.lampe, m.t));
      if (r.vh > 700) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const { x, y, z, avance } = plans.vu(),
        /* penchée sur la fente, on s'approche avec elle */
        pres = doux(N.e.penchee, 0.2, 1.4),
        h = entre(240, 84, pres),
        w = (h * r.vw0) / r.vh0;
      viser(r, k, {
        x: entre(x + avance * w * 0.1, enX(X + FENTE.x), pres),
        y: entre(y - h * 0.2 - 14, enY(-(Y + QUAI)) - 6, pres),
        vh: h,
        vif: entre(0.06, 0.1, pres),
        plan: z,
        tout: { x: enX(X + 25.5), y: enY(-(Y + 9.5)), vh: borne((55 * K * r.vh0) / r.vw0, 420, 900) },
      });
    },
  };
}
