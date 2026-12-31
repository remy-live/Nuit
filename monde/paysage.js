/* ═════════════ LE PAYSAGE ═════════════
   Une seule caméra pour tout. Le cadre du jeu (r) dit où elle est : plus il est grand, plus elle a reculé. Le ciel, l'horizon, la plaine nue et les bateaux couchés sont vus par elle, dans la perspective du film ;
   la montagne et le phare sont dans le plan où marche Doriane, et tombent donc toujours exactement à leur place. */
import { FOYER, HEURES, Oeil, ciel, etoiles, nuages } from '../film/ciel.js';
import { POINT, T, borne, dans, entre, halo, lumiere, placer, poly, rond } from '../film/dessin.js';
import { voilier } from '../film/phare.js';
import { AXE, EPAVE, K, PLAN, X0 as MILIEU, Y0, relief } from './plan.js';
import { deLoin, estLoin, nouvelleImage } from './loin.js';
import { RANGS, bande } from './sable.js';
export { sableA } from './sable.js';

export const NUIT = HEURES.nuit;
export const LOIN = 3140; // la hauteur du cadre quand on voit tout, de la coupole au fond
const HORIZON = [118, 150]; // où est l'horizon dans l'image : de près, de loin
export const recul = r => borne((r.vh - 150) / 900, 0, 1);
export const horizonDe = vh => entre(...HORIZON, recul({ vh }));

/* le cadre, tel qu'il est quand l'image ne penche pas (rendu.js) : r, lui, s'élargit pour que les coins ne soient jamais vides */
export const droit = r => r.droit || r;
/* la caméra qui voit exactement ce que montre le cadre r. L'image fait 200 de haut. r.plan : à quelle distance est ce qu'elle regarde ; d'ordinaire, le plan où marche Doriane. r.hz : où est l'horizon, si le lieu en décide */
export function camera(r) {
  const { cy, vh } = droit(r),
    q = vh / 200,
    hz = r.hz ?? horizonDe(vh),
    d = FOYER / (K / q); // à quelle distance du plan
  return Oeil({ x: (r.cx + r.vw / 2 - MILIEU) / K + AXE, y: -(cy + hz * q - Y0) / K, z: (r.plan ?? PLAN) - d, hz });
}
/* tout ce que le lieu peint : là, dans ce cadre, et rien de ce qui en sort */
export function dansLeCadre(g, r, f) {
  const avant = T.g;
  T.g = g;
  T.vue = [r.cx - 2, r.cy - 2, r.cx + r.vw + 2, r.cy + r.vh + 2, (POINT * r.vh) / 200];
  f();
  T.vue = null;
  T.g = avant;
}
/* dessiner dans l'image, 200 de haut, alors que la toile est déjà réglée sur le cadre */
export function dansLImage(r, f) {
  const { W } = T,
    { cy, vh } = droit(r),
    q = vh / 200;
  T.W = r.vw / q;
  placer(r.cx, cy, q, 0, f);
  T.W = W;
}

const LUNE = [0.2, 78];
/* où elle est dans l'image */
export const laLune = oe => [T.W * LUNE[0] - oe.x * 0.05, oe.hz - LUNE[1]];
/* ciel.lune : une autre place pour elle · ciel.nuage : de 0 à 1, combien un grand nuage la cache */
export function voute(oe, t, { lune = laLune(oe), nuage = 0 } = {}) {
  const [lx, ly] = lune;
  ciel(NUIT, oe.hz, t);
  etoiles(oe.hz, t, 1);
  lumiere(() => halo('#9fc6dc', lx, ly, 44, 0.42 - 0.24 * nuage, 7));
  rond('#e6eef0', lx, ly, 9.5);
  for (const [u, v, q] of [
    [-3, -2, 2],
    [2.6, 2.4, 1.5],
    [1.6, -4, 1],
    [-2, 4, 1.2],
  ])
    rond('#c3d2da', lx + u, ly + v, q, q * 0.9, 0.8);
  nuages(NUIT, oe.hz, t, 0.7);
  if (nuage > 0) cacher(lx - 124 * (1 - nuage), ly, lx, ly, t);
}
/* un grand nuage : de longues lames, bombées dessus, presque plates dessous. x, y : sa place ; l : sa demi-longueur ; h : ses bosses ; c : sa couleur ; a : ce que la lune lui donne */
const DERRIERE = [
    { x: 20, y: -8, l: 44, h: 5.2, c: '#22395a', a: 0.3, cle: 3 },
    { x: -24, y: -5, l: 50, h: 6, c: '#263f61', a: 0.36, cle: 8 },
  ],
  DEVANT = [
    { x: 4, y: 3.4, l: 64, h: 14, c: '#1d3352', a: 0.34, cle: 1 },
    { x: -30, y: 9, l: 48, h: 6.4, c: '#192c4a', a: 0.2, cle: 5 },
    { x: 34, y: 10.4, l: 52, h: 6.2, c: '#172945', a: 0.17, cle: 11 },
  ];
/* son bord, d'un bout à l'autre ; k : 1 dessus, sous zéro dessous ; d : plus bas de tant */
const bord = (X, Y, { l, h, cle }, k, d = 0) =>
  Array.from({ length: 27 }, (_, i) => {
    const u = i / 13 - 1,
      bosses = 0.62 + 0.24 * Math.sin(u * 3.1 + cle) + 0.14 * Math.sin(u * 7.3 + cle * 2.1);
    return [X + u * l, Y + d - k * h * (1 - u * u) ** 0.8 * bosses];
  });
const lame = (x, y, t, o) => {
  const [X, Y] = [x + o.x + 1.4 * Math.sin(t * 0.11 + o.cle), y + o.y],
    dessus = bord(X, Y, o, 1),
    forme = [...dessus, ...bord(X, Y, o, -0.3).reverse()].flat();
  poly(o.c, forme);
  /* le bord que la lune touche */
  dans(forme, () => {
    for (const d of [0.7, 0.42, 0.22]) poly('#7d9db8', [...dessus, ...bord(X, Y, o, 1, o.h * d).reverse()].flat(), o.a);
  });
};
/* x, y : le nuage ; lx, ly : la lune, qui passe entre ses lames */
function cacher(x, y, lx, ly, t) {
  for (const o of DERRIERE) lame(x, y, t, o);
  lumiere(() => halo('#9fc6dc', lx, ly, 26, 0.24, 5));
  for (const o of DEVANT) lame(x, y, t, o);
}

export const BATEAUX = [
  [-62, 190, 1.5, 0.5],
  [-150, 330, 1.6, 0.46],
  [150, 380, 1.5, -0.5],
  [-20, 520, 1.7, 0.4],
  [104, 236, 1.4, 0.36],
];
/* l'épave, au pied de la montagne, vue de loin : le voilier du film */
export const epave = oe => bateau(EPAVE, oe, EPAVE.x, EPAVE.y, EPAVE.z, EPAVE.taille, EPAVE.couche, 0.9);
/* un voilier couché, comme dans le film ; de très loin, son image */
const bateau = (qui, oe, x, y, z, taille, couche, feu) => {
  const s = oe.S(z),
    L = 19 * taille,
    peindre = () => voilier(oe, x, y, z, { h: NUIT, nuit: 0.82, taille, couche, feu });
  if (estLoin(s * taille) && deLoin(qui, oe.X(x, z), oe.Y(y, z), s, Math.round((z - oe.z) / 60), () => [[-L, -L, L, L], peindre]))
    return;
  peindre();
};
/* ce qui est loin peut être moins fin que Doriane : on le peint à part, sur moins de pixels, puis on le pose. T.fond : la part qu'on en garde. */
const FOND = document.createElement('canvas');
export function aLHorizon(f) {
  const { g, fond = 1 } = T;
  if (fond >= 1) return f();
  const { width, height } = g.canvas,
    [l, h] = [Math.ceil(width * fond), Math.ceil(height * fond)],
    { a, b, c, d, e, f: y } = g.getTransform(),
    o = FOND.getContext('2d', { alpha: false });
  if (FOND.width !== l || FOND.height !== h) [FOND.width, FOND.height] = [l, h];
  o.setTransform((a * l) / width, (b * h) / height, (c * l) / width, (d * h) / height, (e * l) / width, (y * h) / height);
  T.g = o;
  f();
  T.g = g;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(FOND, 0, 0, width, height);
  g.restore();
}
/* tout ce qui est derrière le plan : le ciel, puis la plaine jusqu'à nous, et ce qui est posé dessus à son rang. depuis : là où une ville la cache, elle s'arrête à cette distance ; sol : ce que le sable doit savoir (monde/sable.js) ; sol.apres(oe, z, suivant) : ce que le lieu pose sur chaque rang, une fois peint */
export function horizon(r, t, choses = [], depuis = 0, sol) {
  nouvelleImage();
  aLHorizon(() => peindreLHorizon(r, t, choses, depuis, sol));
}
function peindreLHorizon(r, t, choses, depuis, sol) {
  dansLImage(r, () => {
    const oe = camera(r),
      L = [
        ...choses,
        ...BATEAUX.map(b => {
          const [x, z, q, couche] = b;
          return { z, dessin: () => bateau(b, oe, x, relief(x, z) + 2.4 * q, z, q, couche, 0.6) };
        }),
      ].sort((a, b) => b.z - a.z);
    let i = 0;
    voute(oe, t, r.ciel);
    RANGS.loin.forEach((z, j, R) => {
      while (i < L.length && L[i].z > z) L[i++].dessin(oe);
      if (j < R.length - 1 && z > depuis)
        bande(oe, z, R[j + 1], t, 230, { ...sol, suite: j < R.length - 2 && R[j + 1] > depuis });
      sol?.apres?.(oe, z, R[j + 1]);
    });
  });
}
/* et ce qui est devant : le sol qu'on a sous les yeux, entre la caméra et ses pieds */
export function devantElle(r, t, sol) {
  /* de près, le sol est en coupe, comme la roche. Quand on recule, le sable du premier plan monte dans l'image. */
  const k = borne((r.vh - 430) / 700, 0, 1);
  if (!k) return;
  dansLImage(r, () => {
    const oe = camera(r);
    placer(0, 120 * (1 - k) ** 2, 1, 0, () => {
      RANGS.pres.forEach(
        (z, j, R) => j < R.length - 1 && bande(oe, z, R[j + 1], t, 330, { ...sol, coupe: 1, suite: j < R.length - 2 }),
      );
    });
  });
}
/* la plaine entière, de l'horizon à nos pieds, pendant que la mer s'en va. choses : [{ z, dessin }] ; o : ce que le sable doit savoir */
export function plaine(oe, t, choses, o) {
  const L = [...choses].sort((a, b) => b.z - a.z),
    R = [...RANGS.loin, ...RANGS.pres];
  let i = 0;
  R.forEach((z, j) => {
    while (i < L.length && L[i].z > z) L[i++].dessin(oe);
    if (j === R.length - 1 || R[j + 1] >= z) return;
    bande(oe, z, R[j + 1], t, 260, { ...o, suite: j < R.length - 2 });
  });
  while (i < L.length) L[i++].dessin(oe);
}
/* sur une plaine, rien n'est en coupe : le sable vient jusqu'à nous */
export function solDevant(r, t, sol) {
  dansLImage(r, () => {
    const oe = camera(r);
    RANGS.pres.forEach((z, j, R) => j < R.length - 1 && bande(oe, z, R[j + 1], t, 330, { ...sol, suite: j < R.length - 2 }));
  });
}
/* de très loin, elle n'est plus qu'une lumière : on la garde visible */
export function carteDeLaLanterne(r, l) {
  if (l.lum < 0.05) return;
  const q = r.vh / 200;
  lumiere(() => halo('#ffb454', l.x, l.y, 9 * q, 0.5 * l.lum, 5));
  rond('#ffe9b0', l.x, l.y, 0.9 * q, 0.9 * q, borne((r.vh - 700) / 600, 0, 1), 8);
}
