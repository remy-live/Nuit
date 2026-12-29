/* ═════════════ LE PAYSAGE ═════════════
   Une seule caméra pour tout. Le cadre du jeu (r) dit où elle est : plus il est grand, plus elle a reculé. Le ciel, l'horizon, la plaine nue et les bateaux couchés sont vus par elle, dans la perspective du film ;
   la montagne et le phare sont dans le plan où marche Doriane, et tombent donc toujours exactement à leur place. */
import { FOYER, HEURES, Oeil, ciel, etoiles, nuages } from '../film/ciel.js';
import { T, borne, eclat, entre, halo, hasard, lumiere, melange, placer, poly, rond } from '../film/dessin.js';
import { voilier } from '../film/phare.js';
import { AXE, K, LAGUNE, PLAN, X0 as MILIEU, Y0, relief } from './plan.js';

export const NUIT = HEURES.nuit;
export const LOIN = 3140; // la hauteur du cadre quand on voit tout, de la coupole au fond
const HORIZON = [118, 150]; // où est l'horizon dans l'image : de près, de loin
export const recul = r => borne((r.vh - 150) / 900, 0, 1);

/* la caméra qui voit exactement ce que montre le cadre r. L'image fait 200 de haut. */
export function camera(r) {
  const q = r.vh / 200,
    hz = entre(...HORIZON, recul(r)),
    d = FOYER / (K / q); // à quelle distance du plan
  return Oeil({ x: (r.cx + r.vw / 2 - MILIEU) / K + AXE, y: -(r.cy + hz * q - Y0) / K, z: PLAN - d, hz });
}
/* dessiner dans l'image, 200 de haut, alors que la toile est déjà réglée sur le cadre */
export function dansLImage(r, f) {
  const W = T.W,
    q = r.vh / 200;
  T.W = r.vw / q;
  placer(r.cx, r.cy, q, 0, f);
  T.W = W;
}

const LUNE = [0.2, 78];
export function voute(oe, t) {
  const { W } = T,
    [lx, ly] = [W * LUNE[0] - oe.x * 0.05, oe.hz - LUNE[1]];
  ciel(NUIT, oe.hz, t);
  etoiles(oe.hz, t, 1);
  lumiere(() => halo('#9fc6dc', lx, ly, 44, 0.42, 7));
  rond('#e6eef0', lx, ly, 9.5);
  for (const [u, v, q] of [
    [-3, -2, 2],
    [2.6, 2.4, 1.5],
    [1.6, -4, 1],
    [-2, 4, 1.2],
  ])
    rond('#c3d2da', lx + u, ly + v, q, q * 0.9, 0.8);
  nuages(NUIT, oe.hz, t, 0.7);
}

/* ── LA PLAINE ── le fond de la mer, à nu. Des rangs posés une fois pour toutes, de l'horizon jusqu'à nous : la caméra bouge, eux non.
   Entre deux rangs, chaque pli a son côté clair et son côté d'ombre ; dans le sillon, l'eau est restée. */
const RANGS = (() => {
  const p = [];
  for (let d = 2.4; d < 2600; d *= 1.085) p.push(d);
  return { loin: p.map(d => PLAN - 2.4 + d).reverse(), pres: p.map(d => PLAN - d + 1.6).filter(z => z > PLAN - 180) };
})();
const EAU = -(LAGUNE - Y0) / K; // le niveau de ce qui reste d'eau
export const BATEAUX = [
  [-62, 190, 1.5, 0.5],
  [-150, 330, 1.6, 0.46],
  [150, 380, 1.5, -0.5],
  [-20, 520, 1.7, 0.4],
  [104, 236, 1.4, 0.36],
];
function rang(oe, z, t, bas) {
  const { W } = T,
    d = z - oe.z;
  if (d < 1.4) return;
  const s = oe.S(z),
    k = borne(Math.log(2600 / d) / Math.log(2600 / 3.4), 0, 1) ** 0.8,
    /* tout le rang est sous l'image, ou derrière l'horizon : rien à peindre */
    haut = oe.Y(-40, z);
  if (haut > 204 && oe.Y(-84, z) > 204) return;
  const n = 34,
    p = [],
    H = [];
  /* chaque rang est découpé ailleurs que son voisin : pas de colonnes */
  const large = W + 8 + (W + 8) / (n - 1),
    X0 = -4 - (hasard(Math.round(z * 10), 77) * (W + 8)) / (n - 1),
    colonne = i => X0 + (i / n) * large;
  for (let i = 0; i <= n; i++) {
    const X = colonne(i),
      h = relief(oe.x + (X - W / 2) / s, z);
    H.push(h);
    p.push(X, oe.Y(Math.max(h, EAU), z));
  }
  const c = melange(melange(NUIT.ciel[6], NUIT.relief, borne(0.45 + k * 0.8, 0, 1)), NUIT.creux, 0.06 + 0.4 * k * k),
    pas = d * 0.085,
    e = Math.max(0.3, s * 0.35 + pas * s * 0.008),
    /* de quoi rejoindre le rang suivant : de tout près, on ne voit pas de lignes */
    joint = Math.max(e * 3, d < 60 ? 0.09 * s * (oe.y + 80) : 0);
  poly(c, [...p, W + 14, bas, -14, bas]);
  /* une étendue d'eau, sur ce rang : une lame plate, effilée à ses deux bouts */
  let depuis = -1;
  const mouille = i => {
    if (i <= depuis) return;
    let f = i;
    while (f < n && H[f + 1] < EAU) f++;
    depuis = f;
    const bord = (a, b) => (H[a] === H[b] ? 0 : borne((H[a] - EAU) / (H[a] - H[b]), 0, 1)),
      a = colonne(H[i] < EAU ? i : i + bord(i, i + 1)),
      z1 = colonne(f < n ? f + bord(f, f + 1) : n),
      Y = oe.Y(EAU, z),
      l = z1 - a,
      m = Math.min(l * 0.3, 14),
      hh = Math.max(0.5, pas * s * 0.12 + e * 2);
    poly(melange(NUIT.loin, NUIT.pres, k * 0.6), [
      a,
      Y,
      a + m,
      Y - hh * 0.25,
      z1 - m,
      Y - hh * 0.25,
      z1,
      Y,
      z1 - m * 0.8,
      Y + hh,
      a + m * 0.6,
      Y + hh,
    ]);
    eclat(
      NUIT.eclat,
      (a + z1) / 2 + Math.sin(z) * l * 0.2,
      Y + hh * 0.3,
      l * 0.2,
      Math.min(0.5, hh * 0.12),
      0.3 + 0.2 * Math.sin(t * 0.8 + z),
    );
  };
  for (let i = 0; i < n; i++) {
    const [x0, y0, x1, y1] = p.slice(i * 2, i * 2 + 4);
    if (H[i] < EAU || H[i + 1] < EAU) {
      mouille(i);
      continue;
    }
    const l = borne(((y0 - y1) / Math.max(0.5, x1 - x0)) * 2.2, -1, 1);
    if (Math.abs(l) > 0.06)
      poly(
        l > 0 ? NUIT.rive : NUIT.creux,
        [x0, y0, x1 + 0.3, y1, x1 + 0.3, y1 + joint, x0, y0 + joint],
        Math.abs(l) * (l > 0 ? 0.26 : 0.3),
      );
  }
  if (d > 420) return;
  /* des pierres, et des flaques où la lune se regarde. Toujours aux mêmes places. */
  const j = Math.round(z * 10);
  for (let i = 0; i < 7; i++) {
    const x = (hasard(i, j * 3 + 1) - 0.5) * (260 + Math.abs(z - PLAN + 60) * 1.6),
      X = oe.X(x, z);
    if (X < -20 || X > W + 20) continue;
    const h = relief(x, z);
    if (h < EAU + 0.4) continue;
    const Y = oe.Y(h, z) + s * 0.3,
      q = (0.5 + hasard(i, j + 9) * 1.4) * s * borne(d / 40, 0.3, 1);
    if (hasard(i, j + 60) < 0.42) {
      eclat(NUIT.loin, X, Y, q * 3.4, Math.max(0.3, q * 0.34), 0.9);
      eclat(NUIT.eclat, X - q * 0.4, Y - q * 0.05, q * 1.6, Math.max(0.12, q * 0.08), 0.35 + 0.2 * Math.sin(t * 0.8 + i + j));
    } else {
      poly(NUIT.creux, [
        X - q,
        Y + q * 0.2,
        X - q * 0.6,
        Y - q * 0.7,
        X + q * 0.2,
        Y - q * 0.95,
        X + q * 0.9,
        Y - q * 0.2,
        X + q * 1.1,
        Y + q * 0.25,
      ]);
      poly(melange(NUIT.relief, NUIT.rive, 0.5), [
        X - q,
        Y + q * 0.2,
        X - q * 0.6,
        Y - q * 0.7,
        X + q * 0.2,
        Y - q * 0.95,
        X - q * 0.1,
        Y + q * 0.1,
      ]);
    }
  }
}
/* tout ce qui est derrière le plan : le ciel, puis la plaine jusqu'à nous, et ce qui est posé dessus à son rang */
export function horizon(r, t, choses = []) {
  dansLImage(r, () => {
    const oe = camera(r),
      L = [
        ...choses,
        ...BATEAUX.map(([x, z, q, couche]) => ({
          z,
          dessin: () => voilier(oe, x, relief(x, z) + 2.4 * q, z, { h: NUIT, nuit: 0.82, taille: q, couche, feu: 0.6 }),
        })),
      ].sort((a, b) => b.z - a.z);
    let i = 0;
    voute(oe, t);
    for (const z of RANGS.loin) {
      while (i < L.length && L[i].z > z) L[i++].dessin(oe);
      rang(oe, z, t, 230);
    }
  });
}
/* et ce qui est devant : le sol qu'on a sous les yeux, entre la caméra et ses pieds */
export function devantElle(r, t) {
  /* de près, le sol est en coupe, comme la roche. Quand on recule, le sable du premier plan monte dans l'image. */
  const k = borne((r.vh - 430) / 700, 0, 1);
  if (!k) return;
  dansLImage(r, () => {
    const oe = camera(r);
    placer(0, 120 * (1 - k) ** 2, 1, 0, () => {
      for (const z of RANGS.pres) rang(oe, z, t, 330);
    });
  });
}
/* de très loin, elle n'est plus qu'une lumière : on la garde visible */
export function carteDeLaLanterne(r, l) {
  if (l.lum < 0.05) return;
  const q = r.vh / 200;
  lumiere(() => halo('#ffb454', l.x, l.y, 9 * q, 0.5 * l.lum, 5));
  rond('#ffe9b0', l.x, l.y, 0.9 * q, 0.9 * q, borne((r.vh - 700) / 600, 0, 1), 8);
}
