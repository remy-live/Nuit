/* ═════════════ LE PAYSAGE ═════════════
   Une seule caméra pour tout. Le cadre du jeu (r) dit où elle est : plus il est grand, plus elle a reculé. Le ciel, l'horizon, la plaine nue et les bateaux couchés sont vus par elle, dans la perspective du film ;
   la montagne et le phare sont dans le plan où marche Doriane, et tombent donc toujours exactement à leur place. */
import { FOYER, HEURES, Oeil, ciel, etoiles, nuages } from '../film/ciel.js';
import { T, borne, eclat, entre, halo, hasard, lumiere, melange, placer, poly, rond, teinte } from '../film/dessin.js';
import { voilier } from '../film/phare.js';
import { AXE, EPAVE, K, LAGUNE, PLAN, X0 as MILIEU, Y0, relief } from './plan.js';

export const NUIT = HEURES.nuit;
export const LOIN = 3140; // la hauteur du cadre quand on voit tout, de la coupole au fond
const HORIZON = [118, 150]; // où est l'horizon dans l'image : de près, de loin
export const recul = r => borne((r.vh - 150) / 900, 0, 1);

/* la caméra qui voit exactement ce que montre le cadre r. L'image fait 200 de haut. r.plan : à quelle distance est ce qu'elle regarde ; d'ordinaire, le plan où marche Doriane. */
export function camera(r) {
  const q = r.vh / 200,
    hz = entre(...HORIZON, recul(r)),
    d = FOYER / (K / q); // à quelle distance du plan
  return Oeil({ x: (r.cx + r.vw / 2 - MILIEU) / K + AXE, y: -(r.cy + hz * q - Y0) / K, z: (r.plan ?? PLAN) - d, hz });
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

/* ── LA PLAINE ── le fond de la mer, à nu : un filet de triangles posé une fois pour toutes sur le relief, serré de près, large au loin. La caméra bouge, lui non.
   Chaque triangle a sa pente, et la lune l'éclaire selon elle. Là où le sol passe sous le niveau de l'eau, le triangle est coupé net : la rive est une ligne, pas un escalier.
   Le film la voit à toutes les heures, et pendant que la mer s'en va : h est l'heure, eau le niveau. modele : ce que la lune creuse de ses pentes ; 0, le sable est uni. pierres : ce qui traîne dessus */
const EAU = -(LAGUNE - Y0) / K; // le niveau de ce qui reste d'eau
const RAISON = 1.17;
const RANGS = (() => {
  const loin = [],
    pres = [];
  for (let d = 2.4; d < 2700; d *= RAISON) loin.push(PLAN - 2.4 + d);
  for (let d = 0; d < 160; d = d * RAISON + 1.2) pres.push(PLAN - d + 1.6);
  return { loin: loin.reverse(), pres };
})();
/* les nœuds d'un rang : tous les tant de mètres, un peu de travers, un rang sur deux décalé */
const pasDuRang = z => 2.2 + Math.abs(z - PLAN + 2.4) * 0.2;
const nappes = new Map();
const noeud = (z, i) => {
  let L = nappes.get(z);
  if (!L) nappes.set(z, (L = new Map()));
  let n = L.get(i);
  if (!n) {
    const e = pasDuRang(z),
      x = (i + 0.36 * (hasard(i, Math.round(z * 7)) - 0.5) + (hasard(Math.round(z * 7), 5) < 0.5 ? 0.5 : 0)) * e;
    L.set(i, (n = [x, relief(x, z), z]));
  }
  return n;
};
const BRUME = 2600;
const loinDe = d => borne(Math.log(BRUME / d) / Math.log(BRUME / 3.4), 0, 1) ** 0.8;
const couleurs = new WeakMap(); // l'heure → ses tons
/* ce que la lune fait de cette pente : quelques tons, pas plus */
const sable = (k, l, h = NUIT) => {
  let tons = couleurs.get(h);
  if (!tons) couleurs.set(h, (tons = new Map()));
  const a = Math.round(k * 24),
    b = Math.round(l * 7),
    cle = a * 32 + b + 16;
  let c = tons.get(cle);
  if (!c) {
    k = a / 24;
    l = b / 7;
    c = melange(melange(h.ciel[6], h.relief, borne(0.45 + k * 0.8, 0, 1)), h.creux, 0.06 + 0.4 * k * k);
    c = teinte(l > 0 ? melange(c, h.rive, l * 0.3) : melange(c, h.creux, -l * 0.42));
    tons.set(cle, c);
  }
  return c;
};
/* la couleur du sable à cette distance : ce qui y est enfoui la prend */
export const sableA = d => sable(loinDe(Math.max(3.4, d)), 0);
/* une bande du filet, entre deux rangs. bas : jusqu'où on peint dessous, pour que rien ne passe entre deux triangles */
function bande(oe, z0, z1, t, bas, { h = NUIT, eau: niveau = EAU, modele = 1, pierres = 1 } = {}) {
  const { W, g } = T,
    d0 = z0 - oe.z,
    d1 = Math.max(1.5, z1 - oe.z);
  if (d0 < 1.6) return;
  /* toute la bande est sous l'image : rien à peindre */
  if (oe.Y(Math.max(-40, niveau), z0) > 204 && oe.Y(-86, z0) > 204) return;
  const large = (z, d) => {
      const e = pasDuRang(z),
        m = ((W / 2 + 6) * d) / oe.f;
      return [Math.floor((oe.x - m) / e) - 2, Math.ceil((oe.x + m) / e) + 2];
    },
    rang = (z, d) => {
      const [a, b] = large(z, d),
        L = [];
      for (let i = a; i <= b; i++) L.push(noeud(z, i));
      return L;
    },
    A = rang(z0, d0),
    B = rang(z1, d1),
    zv = Math.max(z1, oe.z + 1.5),
    k = loinDe(d0),
    X = p => oe.X(p[0], Math.max(p[2], zv)),
    Y = (p, v) => oe.Y(v, Math.max(p[2], zv)),
    eau = teinte(melange(h.loin, h.pres, k * 0.62));
  /* le dessous : la couleur moyenne, d'un bord à l'autre */
  const fond = [];
  A.forEach((p, i) => {
    const q = A[i - 1],
      [u, v] = q ? [q[1] - niveau, p[1] - niveau] : [1, 1];
    /* la rive, entre deux nœuds */
    if (u * v < 0) fond.push(X([entre(q[0], p[0], u / (u - v)), niveau, p[2]]), Y(p, niveau));
    fond.push(X(p), Y(p, Math.max(p[1], niveau)));
  });
  poly(A.every(p => p[1] < niveau) ? eau : sable(k, 0, h), [...fond, W + 14, bas, -14, bas]);
  const triangle = (p, q, r) => {
    const [ux, uy, uz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      [vx, vy, vz] = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const n = Math.sign(ny) / (Math.hypot(nx, ny, nz) || 1);
    nx *= n;
    nz *= n;
    const l = borne(-nx * 2.6 - nz * 1.5, -1, 1) * modele;
    /* au-dessus de l'eau, au-dessous */
    const sec = [],
      mouille = [],
      rive = [];
    let v = r;
    for (const w of [p, q, r]) {
      const a = v[1] - niveau,
        b = w[1] - niveau;
      if (a * b < 0) {
        const f = a / (a - b),
          c = [entre(v[0], w[0], f), niveau, entre(v[2], w[2], f)];
        sec.push(c);
        mouille.push(c);
        rive.push(c);
      }
      (b >= 0 ? sec : mouille).push(w);
      v = w;
    }
    const trace = (L, c, plat) => {
      if (L.length < 3) return;
      g.fillStyle = c;
      g.beginPath();
      L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q), Y(q, plat ? niveau : q[1])));
      g.closePath();
      g.fill();
    };
    if (sec.length > 2) {
      const c = sable(k, l, h);
      trace(sec, c);
      /* le sable est d'un seul tenant : pas de cheveu entre deux triangles */
      g.strokeStyle = c;
      g.lineWidth = 0.3;
      g.stroke();
    }
    /* là où l'eau vient mourir, un liseré clair */
    if (rive.length === 2) {
      g.strokeStyle = teinte(h.rive);
      g.globalAlpha *= 0.55;
      g.lineWidth = borne(oe.S(p[2]) * 0.22, 0.25, 1.4);
      g.beginPath();
      rive.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q), Y(q, niveau)));
      g.stroke();
      g.globalAlpha = 1;
    }
    if (mouille.length > 2) {
      trace(mouille, eau, 1);
      /* d'un seul tenant */
      g.strokeStyle = eau;
      g.lineWidth = 0.5;
      g.stroke();
    }
  };
  /* on coud les deux rangs : à chaque fois, le fil le plus court */
  let i = 0,
    j = 0;
  while (i < A.length - 1 || j < B.length - 1) {
    const avance = j >= B.length - 1 || (i < A.length - 1 && X(A[i + 1]) - X(B[j]) < X(B[j + 1]) - X(A[i]));
    if (avance) (triangle(A[i], A[i + 1], B[j]), i++);
    else (triangle(A[i], B[j + 1], B[j]), j++);
  }
  if (pierres) semer(oe, z1, d1, t, h, niveau);
}
/* des pierres, et des flaques où la lune se regarde. Toujours aux mêmes places. */
function semer(oe, z, d, t, heure, niveau) {
  if (d > 420 || z - oe.z < 1.6) return;
  const j = Math.round(z * 10),
    s = oe.S(z);
  for (let i = 0; i < 9; i++) {
    const x = (hasard(i, j * 3 + 1) - 0.5) * (260 + Math.abs(z - PLAN + 60) * 1.6),
      X = oe.X(x, z);
    if (X < -20 || X > T.W + 20) continue;
    const h = relief(x, z);
    /* l'eau brille par endroits */
    if (h < niveau - 0.3) {
      const v = Math.sin(t * 0.8 + i * 2 + j);
      if (v > 0) eclat(heure.eclat, X, oe.Y(niveau, z), borne(s * 2.6, 1, 16), borne(s * 0.14, 0.12, 0.6), 0.4 * v);
      continue;
    }
    if (h < niveau + 0.4) continue;
    const Y = oe.Y(h, z) + s * 0.3,
      q = (0.5 + hasard(i, j + 9) * 1.4) * s * borne(d / 40, 0.3, 1);
    if (hasard(i, j + 60) < 0.42) {
      eclat(heure.loin, X, Y, q * 3.4, Math.max(0.3, q * 0.34), 0.9);
      eclat(heure.eclat, X - q * 0.4, Y - q * 0.05, q * 1.6, Math.max(0.12, q * 0.08), 0.35 + 0.2 * Math.sin(t * 0.8 + i + j));
    } else {
      poly(heure.creux, [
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
      poly(melange(heure.relief, heure.rive, 0.5), [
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
export const BATEAUX = [
  [-62, 190, 1.5, 0.5],
  [-150, 330, 1.6, 0.46],
  [150, 380, 1.5, -0.5],
  [-20, 520, 1.7, 0.4],
  [104, 236, 1.4, 0.36],
];
/* l'épave, au pied de la montagne, vue de loin : le voilier du film */
export const epave = oe =>
  voilier(oe, EPAVE.x, EPAVE.y, EPAVE.z, { h: NUIT, nuit: 0.82, taille: EPAVE.taille, couche: EPAVE.couche, feu: 0.9 });
/* tout ce qui est derrière le plan : le ciel, puis la plaine jusqu'à nous, et ce qui est posé dessus à son rang. depuis : là où une ville la cache, elle s'arrête à cette distance */
export function horizon(r, t, choses = [], depuis = 0, sol = {}) {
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
    RANGS.loin.forEach((z, j, R) => {
      while (i < L.length && L[i].z > z) L[i++].dessin(oe);
      if (j < R.length - 1 && z > depuis) bande(oe, z, R[j + 1], t, 230, sol);
    });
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
      RANGS.pres.forEach((z, j, R) => j < R.length - 1 && bande(oe, z, R[j + 1], t, 330));
    });
  });
}
/* la plaine entière, de l'horizon à nos pieds, pendant que la mer s'en va. choses : [{ z, dessin }] ; o.h : l'heure ; o.eau : son niveau ; o.surEau(z) : ce qui brille dessus */
export function plaine(oe, t, choses, o) {
  const L = [...choses].sort((a, b) => b.z - a.z),
    R = [...RANGS.loin, ...RANGS.pres];
  let i = 0;
  R.forEach((z, j) => {
    while (i < L.length && L[i].z > z) L[i++].dessin(oe);
    if (j === R.length - 1 || R[j + 1] >= z) return;
    bande(oe, z, R[j + 1], t, 260, o);
    o.surEau?.(z);
  });
  while (i < L.length) L[i++].dessin(oe);
}
/* sur une plaine, rien n'est en coupe : le sable vient jusqu'à nous */
export function solDevant(r, t, sol = {}) {
  dansLImage(r, () => {
    const oe = camera(r);
    RANGS.pres.forEach((z, j, R) => j < R.length - 1 && bande(oe, z, R[j + 1], t, 330, sol));
  });
}
/* de très loin, elle n'est plus qu'une lumière : on la garde visible */
export function carteDeLaLanterne(r, l) {
  if (l.lum < 0.05) return;
  const q = r.vh / 200;
  lumiere(() => halo('#ffb454', l.x, l.y, 9 * q, 0.5 * l.lum, 5));
  rond('#ffe9b0', l.x, l.y, 0.9 * q, 0.9 * q, borne((r.vh - 700) / 600, 0, 1), 8);
}
