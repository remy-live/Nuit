/* ═════════════ LE SABLE ═════════════
   Un seul sable, partout, dans le film comme dans le jeu. Il est uni : des bandes, comme le ciel, et c'est la lanterne qui l'éclaire.
   La mer n'a rien laissé sur les bosses ; dans les creux, il reste de longues lames d'eau, si minces qu'elles ne sont que du ciel couché par terre. */
import { HEURES } from '../film/ciel.js';
import { T, borne, eclat, entre, hasard, horsDeVue, melange, poly, teinte, tracer } from '../film/dessin.js';
import { AXE, K, LAGUNE, PLAN, X0, Y0, cime, fondNu, relief } from './plan.js';

const NUIT = HEURES.nuit;
const EAU = -(LAGUNE - Y0) / K; // le niveau de ce qui reste de mer
/* les rangs : serrés de près, larges au loin */
const RAISON = 1.17;
export const RANGS = (() => {
  const loin = [],
    pres = [];
  for (let d = 2.4; d < 2700; d *= RAISON) loin.push(PLAN - 2.4 + d);
  for (let d = 0; d < 160; d = d * RAISON + 1.2) pres.push(PLAN - d + 1.6);
  return { loin: loin.reverse(), pres };
})();
/* le relief le long d'un rang : assez de points pour que le dos d'un banc soit une courbe, d'aussi loin qu'on le voie */
export const pasDuRang = z => 1.1 + Math.abs(z - PLAN + 2.4) * 0.055;
/* devant nous, la côte est en coupe : le sol n'y est que le fond de la mer */
const memoire = [new Map(), new Map()];
const noeud = (z, i, coupe) => {
  let L = memoire[coupe].get(z);
  if (!L) memoire[coupe].set(z, (L = new Map()));
  let n = L.get(i);
  if (!n) {
    const x = i * pasDuRang(z);
    L.set(i, (n = [x, (coupe ? fondNu : relief)(x, z), z]));
  }
  return n;
};
const BRUME = 2600;
const loinDe = d => borne(Math.log(BRUME / d) / Math.log(BRUME / 3.4), 0, 1) ** 0.8;
const tons = new WeakMap(); // l'heure → ses tons
const sable = (k, h) => {
  let L = tons.get(h);
  if (!L) tons.set(h, (L = []));
  const i = Math.round(k * 24);
  k = i / 24;
  return (L[i] ??= teinte(melange(melange(h.ciel[6], h.relief, borne(0.45 + k * 0.8, 0, 1)), h.creux, 0.06 + 0.4 * k * k)));
};
/* sa couleur à cette distance : ce qui y est enfoui la prend */
export const sableA = (d, h = NUIT) => sable(loinDe(Math.max(3.4, d)), h);

/* ── LES LAMES D'EAU ── x, z : son milieu ; L : sa demi-longueur ; l : sa demi-largeur ; vue : de 0 à 1, elle se découvre */
/* ses trois bords, dans l'espace : le sable mouillé, l'eau, et le ciel qu'elle garde. Ils ne bougent pas : on les cherche une fois */
const bords = new WeakMap();
const rivages = q => {
  let R = bords.get(q);
  if (R) return R;
  const { x, z, L, l, cle } = q,
    n = 24,
    bord = (f, c) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = i / n,
          px = x + (u * 2 - 1) * L * (0.94 + 0.06 * f),
          onde = 0.7 + 0.3 * Math.sin(u * 9 + cle * (c + 2)) + 0.2 * Math.sin(u * 21 + cle),
          pz = z + c * l * f * Math.sin(Math.PI * u) ** 0.8 * onde + 0.3 * l * Math.sin(u * 5 + cle);
        return [px, relief(px, pz) + 0.02, pz];
      });
  R = [1.3, 1, 0.5].map(f => [...bord(f, 1), ...bord(f, -0.7).reverse()]);
  bords.set(q, R);
  return R;
};
export function lame(q, oe, lampe, t, { h = NUIT, vue = 1 } = {}) {
  const { x, z, L, l, cle } = q;
  const s = oe.S(z),
    d = z - oe.z;
  /* l'eau est à plat : d'en dessous, on ne la voit pas */
  vue *= borne(oe.y - relief(x, z), 0, 1);
  if (!vue || d < 1.6 || oe.X(x + L, z) < -10 || oe.X(x - L, z) > T.W + 10) return;
  const y = (u, q) => oe.Y(relief(u, q) + 0.02, Math.max(q, oe.z + 1.3)),
    [autour, eau, coeur] = rivages(q).map(P =>
      P.flatMap(([u, v, w]) => [oe.X(u, Math.max(w, oe.z + 1.3)), oe.Y(v, Math.max(w, oe.z + 1.3))]),
    );
  if (horsDeVue(autour)) return;
  const k = borne((z - PLAN) / 60, 0, 1);
  /* le sable mouillé autour, l'eau, et le ciel qu'elle garde */
  poly(melange(sableA(d, h), h.creux, 0.4), autour, 0.55 * vue);
  poly(melange('#2b5470', h.ciel[6], 0.25 + 0.6 * k), eau, vue);
  poly(melange('#3f7390', h.ciel[6], 0.3 + 0.6 * k), coeur, 0.7 * vue);
  /* la lune y descend ; la lanterne aussi */
  const lx = T.W * 0.2 - oe.x * 0.05;
  for (let i = 0; i < 7; i++) {
    const w = z + l * 0.7 * (hasard(i, cle) * 2 - 1),
      u = x + L * 0.75 * (hasard(i, cle + 5) * 2 - 1),
      q = Math.max(0, Math.sin(t * (0.5 + 0.4 * hasard(i, 3)) + i * 2 + cle)),
      c = Math.exp(-(((oe.X(u, w) - lx) / 46) ** 2));
    eclat(h.eclat, oe.X(u, w), y(u, w), borne(s * 0.5, 1, 9), borne(s * 0.03, 0.12, 0.5), (0.1 + 0.8 * c) * q * vue);
  }
  if (!lampe) return;
  const a = (lampe.x - X0) / K + AXE,
    e = lampe.lum * borne(1 - Math.hypot(PLAN - 0.3 - z, ((lampe.y - Y0) / K + relief(a, z)) * 0.5) / 7, 0, 1);
  if (e > 0.05 && Math.abs(a - x) < L * 0.85)
    for (let i = 0; i < 4; i++)
      eclat('#ffc878', oe.X(a, z) + Math.sin(t * 2 + i) * 0.8, y(a, z + l * (0.4 - i * 0.25)), s * 0.24, 0.4, 0.7 * e * vue);
}
/* l'eau cherche le plat : autour de (x, z), jusqu'où peut-elle s'étendre sans que le sable monte ou descende ? Rend son milieu et sa demi-longueur */
export function aPlat(x, z, long) {
  const y = relief(x, z),
    jeu = 0.24 + 0.006 * Math.abs(z - PLAN),
    tient = sens => {
      let L = 0;
      while (L < long && Math.abs(relief(x + sens * (L + 0.5), z) - y) < jeu) L += 0.5;
      return Math.min(L, long);
    },
    [g, d] = [tient(-1), tient(1)];
  return { x: x + (d - g) / 2, L: (g + d) / 2 };
}
/* où la mer en a laissé : des rangées, de plus en plus espacées. Seulement dans les creux, et jamais sous les pas de Doriane. */
const RANGEES = (() => {
  const R = [];
  const suivre = (z, sens) => {
    for (let j = 0; Math.abs(z - PLAN) < 330; j++) {
      const loin = Math.abs(z - PLAN);
      R.push({ z, e: 1 + loin * 0.03, j: sens * (j + 1), lames: new Map() });
      z += sens * (1.5 + loin * 0.12);
    }
  };
  suivre(PLAN + 2, 1);
  suivre(PLAN - 2, -1);
  return R;
})();
const LARGEUR = 0.85; // la plus large, avant qu'elle grandisse avec la distance
const lameEn = (rang, i) => {
  if (rang.lames.has(i)) return rang.lames.get(i);
  const { z, e, j } = rang,
    c = i * 17 + j * 5,
    x = (i + 0.6 * (hasard(c, 6) - 0.5) + 0.5 * (j & 1)) * 13 * e,
    r = 11 * e,
    creux = (relief(x - r, z) + relief(x + r, z) + relief(x, z - r) + relief(x, z + r)) / 4 - relief(x, z),
    l = (0.35 + (LARGEUR - 0.35) * hasard(c, 8)) * e;
  let q = null;
  if (creux > 0.12 * e && Math.abs(z - PLAN) > 1.4 * l + 0.4) {
    const { x: m, L } = aPlat(x, z, (3.5 + 6 * hasard(c, 7)) * e);
    if (L > 1.5 * e) q = { x: m, z, L, l, cle: c, y: relief(m, z) };
  }
  rang.lames.set(i, q);
  return q;
};

/* ── UNE BANDE ── le sol entre deux rangs. Là où il passe sous l'eau, il est coupé net : la rive est une ligne, pas un escalier.
   bas : jusqu'où on peint dessous. o.coupe : la bande est devant le plan où elle marche. o.suite : une autre bande vient juste après. o.h : l'heure ; o.eau : le niveau de la mer ; o.lampe : la lanterne ; o.surEau(z) : ce qui brille sur la mer */
export function bande(
  oe,
  z0,
  z1,
  t,
  bas,
  { h = NUIT, eau: niveau = EAU, lampe = null, surEau = null, coupe = 0, suite = 0 } = {},
) {
  const { W, g } = T,
    d0 = z0 - oe.z;
  if (d0 < 1.6) return;
  /* toute la bande est sous l'image : rien à peindre */
  const large = z => ((W / 2 + 6) * Math.max(1.5, z - oe.z)) / oe.f;
  if (oe.Y(Math.max(cime(oe.x + large(z0)), niveau), z0) > 204 && oe.Y(-86, z0) > 204) return;
  const rang = z => {
      const e = pasDuRang(z),
        m = large(z),
        L = [];
      for (let i = Math.floor((oe.x - m) / e) - 1; i <= Math.ceil((oe.x + m) / e) + 1; i++) L.push(noeud(z, i, coupe));
      return L;
    },
    A = rang(z0),
    B = rang(z1),
    zv = Math.max(z1, oe.z + 1.5),
    k = loinDe(d0),
    X = p => oe.X(p[0], Math.max(p[2], zv)),
    Y = p => oe.Y(Math.max(p[1], niveau), Math.max(p[2], zv)),
    sec = sable(k, h),
    eau = teinte(melange(h.loin, h.pres, k * 0.4)),
    /* le profil du rang, avec les points où il coupe l'eau */
    dos = [];
  A.forEach((p, i) => {
    const q = A[i - 1];
    if (q && q[1] > niveau !== p[1] > niveau) {
      const u = (q[1] - niveau) / (q[1] - p[1]);
      dos.push(X([entre(q[0], p[0], u), niveau, p[2]]), Y([0, niveau, p[2]]));
    }
    dos.push(X(p), Y(p));
  });
  const tout = [...A, ...B],
    noyee = tout.every(p => p[1] < niveau),
    seche = tout.every(p => p[1] >= niveau);
  /* pas plus bas que le rang suivant : le reste, c'est lui qui le peindra */
  const dessous = suite
    ? B.map(p => [X(p), Math.min(bas, Y(p) + 3)]).reverse()
    : [
        [W + 14, bas],
        [-14, bas],
      ];
  if (dessous.some(([, y]) => y > -10)) poly(noyee ? eau : sec, [...dos, ...dessous.flat()]);
  if (!noyee && !seche) rive(A, B, niveau, { X, Y, g, eau });
  if (!seche && !surEau) scintiller(oe, z1, t, h, niveau);
  surEau?.(z0);
  if (!noyee) laisser(oe, z0, z1, t, h, niveau, lampe);
}
/* entre deux rangs, on coud des triangles, et on ne garde de chacun que ce qui est sous l'eau : le reste est déjà peint. D'une seule forme, donc sans couture. */
function rive(A, B, niveau, { X, Y, g, eau }) {
  g.fillStyle = eau;
  g.beginPath();
  const triangle = (...P) => {
    const M = [];
    P.forEach((w, i) => {
      const v = P[(i + 2) % 3];
      if (v[1] > niveau !== w[1] > niveau) {
        const f = (v[1] - niveau) / (v[1] - w[1]);
        M.push([entre(v[0], w[0], f), niveau, entre(v[2], w[2], f)]);
      }
      if (w[1] <= niveau) M.push(w);
    });
    if (M.length < 3) return;
    const p = M.flatMap(q => [X(q), Y(q)]);
    if (horsDeVue(p, 1, false)) return;
    tracer(p);
  };
  let i = 0,
    j = 0;
  while (i < A.length - 1 || j < B.length - 1) {
    const avance = j >= B.length - 1 || (i < A.length - 1 && X(A[i + 1]) - X(B[j]) < X(B[j + 1]) - X(A[i]));
    if (avance) (triangle(A[i], A[i + 1], B[j]), i++);
    else (triangle(A[i], B[j + 1], B[j]), j++);
  }
  g.fill();
}
/* la mer qui reste brille par endroits, toujours aux mêmes */
function scintiller(oe, z, t, h, niveau) {
  const d = z - oe.z;
  if (d > 420 || d < 1.6) return;
  const j = Math.round(z * 10),
    s = oe.S(z);
  for (let i = 0; i < 9; i++) {
    const x = (hasard(i, j * 3 + 1) - 0.5) * (260 + Math.abs(z - PLAN + 60) * 1.6),
      v = Math.sin(t * 0.8 + i * 2 + j);
    if (v > 0 && relief(x, z) < niveau - 0.3)
      eclat(h.eclat, oe.X(x, z), oe.Y(niveau, z), borne(s * 2.6, 1, 16), borne(s * 0.14, 0.12, 0.6), 0.4 * v);
  }
}
/* les lames dont le bord le plus proche est dans cette bande : tout le sable qu'elles touchent est déjà peint */
function laisser(oe, z0, z1, t, h, niveau, lampe) {
  for (const rang of RANGEES) {
    const pied = rang.z - 1.2 * LARGEUR * rang.e;
    if (pied >= z0 || pied < z1 || rang.z - oe.z < 1.6) continue;
    const pas = 13 * rang.e,
      m = ((T.W / 2) * (rang.z - oe.z)) / oe.f + pas;
    for (let i = Math.floor((oe.x - m) / pas); i <= (oe.x + m) / pas; i++) {
      const q = lameEn(rang, i),
        vue = q && borne((q.y - niveau - 0.6) / 2.5, 0, 1);
      if (vue > 0) lame(q, oe, lampe, t, { h, vue });
    }
  }
}
