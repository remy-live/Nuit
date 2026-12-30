/* ═════════════ LA ROCHE, DE PRÈS ═════════════
   De loin, la montagne est faite des grands pans du film, et de ses contreforts. De près, on voit toute la pierre (falaise.js) : ses dalles, ses éclats, ses couches. Les couleurs viennent des pans du film : de près et de loin, c'est la même montagne. */
import { T, TAU, borne, dans, dansTous, entre, hasard, horsDeVue, melange, placer, poly } from '../film/dessin.js';
import { CONTOUR, PANS, algues, roche, tonDeLaRoche } from '../film/tableaux/6-reflux.js';
import { rocheDuPhare } from '../film/phare.js';
import { LUNE_HAUTE, blanchir, eclaire, facetteEclairee, lueur } from './clarte.js';
import { falaise } from './falaise.js';
import { cadreDe, deLoin } from './loin.js';
import { NUIT } from './paysage.js';
import {
  BAS,
  CHEMIN,
  COTE,
  ECUEIL,
  FIN_DU_MONDE,
  K,
  LARGEUR,
  MASSIF,
  MER,
  X0,
  Y0,
  duPhare,
  enY,
  sable,
  solDuFond,
  terre,
} from './plan.js';

const C = 34, // la taille d'une maille
  ton = tonDeLaRoche(NUIT, 1);
const dedans = (p, x, y) => {
  let n = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) n = !n;
  return n;
};
/* la montagne, et la roche où le phare est bâti */
const TOUS = [...PANS];
rocheDuPhare((c, p) => TOUS.push([c, p]), 0.9);
const SOMMET = duPhare(TOUS[PANS.length][1]),
  BORDS = duPhare(CONTOUR);
/* au pied de la montagne commence le sable */
const PIED = 1023,
  SABLE = melange(NUIT.relief, NUIT.rive, 0.12),
  /* où commence la pierre de la côte, où commence la vase du port */
  [ROC, PORT] = [COTE[0], COTE.at(-2)],
  jusqu = x => CHEMIN.findIndex((v, i) => i % 2 === 0 && v > x),
  PLAGE = [PIED, BAS + 30, PIED, sable(PIED) - 4, ...CHEMIN.slice(0, jusqu(ROC)), ROC, BAS + 30],
  /* pour l'œil, la côte continue à droite, là où elle n'ira jamais */
  ARRIERE = 9800,
  QUAI = [...CHEMIN.slice(jusqu(PORT)), ARRIERE, CHEMIN.at(-1)],
  FALAISE = [ROC, BAS + 30, ...COTE, ...QUAI, ARRIERE, BAS + 30],
  /* la vase : une couche sur la pierre, plus ou moins épaisse */
  EPAISSE = x => borne((x - PORT) / 90, 0, 1) * (20 + 5 * Math.sin(x * 0.021) + 3 * Math.sin(x * 0.053)),
  BASSIN = [
    ...[PORT, COTE.at(-1), ...QUAI],
    ...Array.from({ length: 60 }, (_, i) => entre(CHEMIN.at(-2), PORT, i / 59)).flatMap((x, i) => [
      i ? x : ARRIERE,
      solDuFond(x) + EPAISSE(x),
    ]),
  ],
  /* les pierres de la côte : les mêmes que celles de la montagne, par grands pans */
  PIERRES = ['#654868', '#5a3f61', '#4b3358', '#5f4466', '#533a5e'];
/* la couleur du pan où tombe ce point */
const couleurs = new Map();
function pan(i, j, x, y) {
  const cle = i * 4096 + j;
  let c = couleurs.get(cle);
  if (!c) {
    const u = (x - X0) / K,
      v = (y - Y0) / K;
    if (x > ROC && (x < PORT || y > solDuFond(x) + EPAISSE(x))) {
      const [a, b] = [Math.floor((x + 60 * Math.sin(y / 190)) / 250), Math.floor((y + 70 * Math.sin(x / 160)) / 330)];
      c = ton(PIERRES[Math.floor(hasard(a + 40, b + 60) * PIERRES.length)]);
    } else if (x > PIED) c = melange(SABLE, NUIT.creux, borne((y - sable(x)) / 170, 0, 0.7));
    else {
      c = '#2a1a40';
      for (const [q, p] of TOUS) if (dedans(p, u, v)) c = q;
      c = ton(c);
    }
    c = c.map(q => q * (0.94 + 0.12 * hasard(i, j + 500)));
    couleurs.set(cle, c);
  }
  return c;
}
const noeud = (i, j) => [
  (i + 0.5 + (hasard(i, j) - 0.5) * 0.8) * C,
  (j + 0.5 + (hasard(i, j + 300) - 0.5) * 0.8) * C,
  hasard(i, j + 600) * C * 0.75,
];
/* la pierre bâtie : les dalles de falaise.js, dans les couleurs du film. Une tablette tournée vers le ciel blanchit un peu. */
const CAVITE = [296, 530, 660, 1000]; // le seul endroit où la montagne est creuse
function pierre(r, l, sombre, tailles = r.vh > 420 ? 2 : 3) {
  const [a, b, c, d] = sombre ? CAVITE : [-1e4, -1e4, 1e4, 1e4],
    cadre = [Math.max(a, r.cx), Math.max(b, r.cy), Math.min(c, r.cx + r.vw), Math.min(d, r.cy + r.vh)];
  falaise(cadre, tailles, sombre ? 0.2 : 1, (f, i, j) => {
    const c = pan(i + 2048, j + 2048, f.x, f.y);
    return facetteEclairee(f.haut && !sombre ? blanchir(c, 0.24) : c, f.n, f.x, f.y, { l, dedans: sombre, large: f.large });
  });
}
/* le sable, lui, est un filet de triangles */
function maille(r, l) {
  const i0 = Math.floor(r.cx / C) - 1,
    i1 = Math.ceil((r.cx + r.vw) / C) + 1,
    j0 = Math.floor(r.cy / C) - 1,
    j1 = Math.ceil((r.cy + r.vh) / C) + 1;
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const a = noeud(i, j),
        b = noeud(i + 1, j),
        c = noeud(i + 1, j + 1),
        d = noeud(i, j + 1);
      facette(a, b, hasard(i, j + 900) < 0.5 ? c : d, 2 * i, j, l);
      if (hasard(i, j + 900) < 0.5) facette(a, c, d, 2 * i + 1, j, l);
      else facette(b, c, d, 2 * i + 1, j, l);
    }
}
function facette(a, b, c, i, j, l) {
  if (horsDeVue([a[0], a[1], b[0], b[1], c[0], c[1]])) return;
  const x = (a[0] + b[0] + c[0]) / 3,
    y = (a[1] + b[1] + c[1]) / 3,
    [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const N = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
    n = Math.sign(N[2]) / (Math.hypot(...N) || 1),
    { g } = T;
  g.fillStyle = facetteEclairee(
    pan(i + 2048, j + 1024, x, y),
    N.map(v => v * n),
    x,
    y,
    { l, ombre: 0.66, part: 0.48 },
  );
  /* un peu plus grande que nature : sans ça, un cheveu clair passe entre deux facettes */
  g.beginPath();
  g.moveTo(x + (a[0] - x) * 1.03, y + (a[1] - y) * 1.03);
  g.lineTo(x + (b[0] - x) * 1.03, y + (b[1] - y) * 1.03);
  g.lineTo(x + (c[0] - x) * 1.03, y + (c[1] - y) * 1.03);
  g.closePath();
  g.fill();
}

/* ── LE BORD ── chaque arête de la roche, et de quel côté est le vide */
const aretes = p => {
  let aire = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) aire += p[j] * p[i + 1] - p[i] * p[j + 1];
  const s = Math.sign(aire),
    L = [];
  for (let i = 0, n = p.length; i < n; i += 2) {
    const [x, y, u, v] = [p[i], p[i + 1], p[(i + 2) % n], p[(i + 3) % n]],
      d = Math.hypot(u - x, v - y);
    if (d > 0.5) L.push({ x, y, u, v, d, nx: (s * (v - y)) / d, ny: (-s * (u - x)) / d, i, a: p });
  }
  return L;
};
const ARETES = [
  ...aretes(MASSIF).filter(a => a.x > 60 && a.u > 60 && a.x < LARGEUR + 30 && a.y < BAS && a.v < BAS),
  ...aretes(ECUEIL),
  ...aretes(terre(LARGEUR + 40, FIN_DU_MONDE)).filter(a => a.y < BAS && a.v < BAS),
];
const hors = (r, a, m) =>
  Math.max(a.x, a.u) < r.cx - m ||
  Math.min(a.x, a.u) > r.cx + r.vw + m ||
  Math.max(a.y, a.v) < r.cy - m ||
  Math.min(a.y, a.v) > r.cy + r.vh + m;
/* La tranche : là où la roche se termine, elle s'use. Sur le dessus, des plaques claires, plus ou moins épaisses, où la lune se pose ; sur les parois et sous les surplombs, une écaille ici ou là.
   Elle a la couleur du pan qui est dessous. */
const TRANCHE = [
  ARETES.filter(a => a.a === MASSIF),
  ARETES.filter(a => a.a === ECUEIL),
  ARETES.filter(a => a.x > LARGEUR + 30),
].flatMap((L, q) => {
  const anneau = q === 1; // l'écueil fait le tour ; les deux autres vont d'un bout à l'autre
  /* des points de loin en loin, jamais régulièrement ; aux angles, la normale est celle du coin */
  const P = [];
  L.forEach((a, k) => {
    const avant = L[k - 1] || (anneau ? L.at(-1) : a),
      plage = a.x > PIED + 40 && a.y > 2050,
      n = Math.max(1, Math.round(a.d / (plage ? 24 : 19)));
    for (let i = 0; i < n; i++) {
      const u = i ? (i + (hasard(a.i + q * 999, i) - 0.5) * 0.8) / n : 0,
        g = a.i * 40 + i;
      let [nx, ny] = i ? [a.nx, a.ny] : [a.nx + avant.nx, a.ny + avant.ny];
      const d = Math.hypot(nx, ny) || 1,
        e = entre(0.8, ny / d < -0.3 ? 9 : 3, hasard(g, 11) ** 1.4),
        [x, y] = [entre(a.x, a.u, u), entre(a.y, a.v, u)];
      P.push({ x, y, ny: ny / d, nx: nx / d, g, plage, fx: x - (nx / d) * e + (hasard(g, 12) - 0.5) * 5, fy: y - (ny / d) * e });
    }
  });
  const F = [];
  for (let i = 0; i < (anneau ? P.length : P.length - 1); i++) {
    const [a, b] = [P[i], P[(i + 1) % P.length]],
      haut = -(a.ny + b.ny) / 2,
      dessus = haut > 0.25;
    if (Math.hypot(a.x - b.x, a.y - b.y) > 60 || (!dessus && hasard(a.g, 13) < 0.5)) continue;
    const x = (a.x + b.x) / 2,
      y = (a.y + b.y) / 2,
      base = pan(Math.floor(x / 17) + 2048, Math.floor(y / 34) + 1500, a.fx - a.nx * 6, a.fy - a.ny * 6),
      v = hasard(a.g, 14),
      coul = dessus
        ? melange(base, LUNE_HAUTE, (0.1 + 0.34 * v) * (a.plage ? 0.7 : 1))
        : haut < -0.3
          ? melange(base, '#0d0a20', 0.5)
          : melange(base, a.nx < 0 ? LUNE_HAUTE : '#1a1230', 0.14 + v * 0.24);
    F.push({ x, y, coul: coul.map(v => v * 1.4), p: [a.x, a.y, b.x, b.y, b.fx, b.fy, a.fx, a.fy] });
  }
  return F;
});
function tranche(r, l) {
  const [x0, y0, x1, y1] = [r.cx - 20, r.cy - 20, r.cx + r.vw + 20, r.cy + r.vh + 20];
  for (const f of TRANCHE) if (f.x > x0 && f.x < x1 && f.y > y0 && f.y < y1) poly(eclaire(f.coul, lueur(l, f.x, f.y)), f.p);
}
/* ce qui est planté dans le sol : son pied y entre (on le peint avant la roche), et un peu de sable est remonté autour. sol(x) : la hauteur du sol ; large : l'épaisseur de ce qui est planté */
export function enfouir(l, x, sol, large) {
  const y = sol(x),
    e = Math.min(5, 1.6 + large * 0.4),
    p = (u, v) => [x + u * large, sol(x + u * large) - v * e],
    c = melange(pan(Math.floor(x / 17) + 2048, Math.floor(y / 34) + 1500, x, y + 8), LUNE_HAUTE, 0.2).map(v => v * 1.3),
    k = lueur(l, x, y);
  poly(eclaire(c, k), [...p(-2.1, -0.4), ...p(-1.25, 0.45), ...p(-0.6, 1), ...p(0.15, 0.72), ...p(0.3, -0.6)]);
  poly(
    eclaire(
      c.map(v => v * 0.86),
      k,
    ),
    [...p(0.12, 0.74), ...p(0.7, 0.95), ...p(1.3, 0.4), ...p(2.2, -0.4), ...p(0.2, -0.6)],
  );
  /* deux cailloux, qui ont roulé là */
  for (const [u, r] of [
    [-1.55, 0.5],
    [1.5, 0.38],
  ]) {
    const [a, b] = p(u, 0.2),
      q = r * e * 0.7;
    poly(eclaire(melange(c, '#2a2038', 0.35), k), [
      a - q * 1.3,
      b + q * 0.6,
      a - q * 0.5,
      b - q * 0.8,
      a + q * 0.7,
      b - q * 0.6,
      a + q * 1.3,
      b + q * 0.6,
    ]);
  }
}
/* ce que la mer a laissé, accroché aux arêtes : des moules, des étoiles, des algues. Au-dessus de l'ancienne mer, rien. */
function restes(r, l, t) {
  for (const a of ARETES) {
    if (hors(r, a, 40) || a.y < enY(-MER) + 10) continue;
    const n = Math.floor(a.d / 11);
    for (let q = 0; q < n; q++) {
      const h = hasard(a.i * 31 + q, 7),
        k = (q + 0.2 + 0.6 * hasard(a.i * 31 + q, 8)) / n,
        x = entre(a.x, a.u, k),
        y = entre(a.y, a.v, k),
        e = lueur(l, x, y),
        c = v => eclaire(v, e);
      if (a.ny > 0.35) {
        if (h < 0.62) algue(x, y - 1, 7 + 22 * hasard(a.i + q, 9), t, c, a.i + q, 1);
      } else if (a.ny < -0.5) {
        if (h < 0.16) moules(x, y, c, a.i + q);
        else if (h < 0.2) etoile(x, y - 0.6, 2 + hasard(q, a.i) * 1.4, c(h < 0.18 ? '#e4733f' : '#c4503f'), q);
        else if (h < 0.42) algue(x, y, 4 + 5 * h, t, c, a.i + q, 0, (a.v - a.y) / (a.u - a.x || 1));
        else if (h < 0.5) poly(c('#d9d2cc'), [x - 1.3, y, x - 0.5, y - 1.5, x + 0.5, y - 1.6, x + 1.4, y]);
      } else if (h < 0.3) {
        poly(c('#b9a9b4'), [x, y - 1.2, x + a.nx * 1.3, y - 0.2, x + a.nx * 0.9, y + 0.9, x, y + 1.3]);
      } else if (h < 0.5) algue(x + a.nx, y, 6 + 14 * h, t, c, a.i + q, 1);
    }
  }
}
/* pend : elle tombe du plafond ; sinon, l'eau ne la porte plus, elle est couchée */
function algue(x, y, L, t, c, i, pend, pente = 0) {
  const s0 = hasard(i, 5) < 0.5 ? -1 : 1,
    m0 = u => u * L * s0 * pente,
    b = Math.sin(t * 0.9 + i) * 1.1,
    w = 0.9 + hasard(i, 3) * 0.9,
    vert = c(['#2f6a55', '#2a5a58', '#3f7a52', '#6b5a3a'][Math.floor(hasard(i, 4) * 4)]);
  if (pend)
    poly(vert, [x - w, y, x + w, y, x + w * 0.8 + b * 0.4, y + L * 0.6, x + b, y + L, x - w * 0.6 + b * 0.5, y + L * 0.55]);
  else {
    const s = hasard(i, 5) < 0.5 ? -1 : 1;
    /* couchée sur l'arête, elle en épouse la pente et déborde un peu */
    const p = m => m * L * s;
    poly(vert, [
      x - p(0.6),
      y + m0(-0.6),
      x - p(0.2),
      y - 1.5 + m0(-0.2),
      x + p(0.3),
      y - 1.1 + m0(0.3),
      x + p(0.9),
      y + m0(0.9),
      x + p(0.5),
      y + 2.2 + m0(0.5),
      x + p(0.1),
      y + 1 + m0(0.1),
      x - p(0.2),
      y + 2.8 + m0(-0.2),
    ]);
  }
}
/* une grappe de moules : des gouttes serrées, chacune penchée à sa façon */
function moules(x, y, c, i) {
  for (let k = 0; k < 5; k++) {
    const a = (k - 2) * 0.34 + (hasard(i, k) - 0.5) * 0.3,
      h = 2.6 + hasard(i, k + 9) * 1.3 - Math.abs(k - 2) * 0.4,
      [s, q] = [Math.sin(a), Math.cos(a)],
      u = x + (k - 2) * 0.8,
      P = (d, e) => [u + s * d * h + q * e, y + 0.6 - q * d * h + s * e];
    poly(c('#27305a'), [...P(0, 0), ...P(0.5, -0.75), ...P(0.9, -0.5), ...P(1.05, 0.1), ...P(0.8, 0.7), ...P(0.4, 0.6)]);
    poly(c('#566aa2'), [...P(0.12, -0.05), ...P(0.55, -0.6), ...P(0.88, -0.35), ...P(0.6, 0.05)]);
  }
}
function etoile(x, y, R, c, i) {
  const p = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU + i,
      q = k % 2 ? R * 0.42 : R;
    p.push(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.55);
  }
  poly(c, p);
}

/* ── LE TOUT ── r : le cadre ; l : la lanterne */
/* pour l'œil, la montagne continue à gauche, là où elle n'ira jamais */
const PLEIN = [
  [
    ...MASSIF.slice(
      0,
      MASSIF.findIndex((v, i) => i % 2 === 0 && v > 1000 && MASSIF[i + 1] > 2050),
    ),
    PIED,
    2060,
    PIED,
    BAS + 30,
    -1600,
    BAS + 30,
  ].map((v, i) => (i % 2 || v > -60 ? v : -1600)),
  ECUEIL,
];
const proche = r => borne((620 - r.vh) / 260, 0, 1);
/* d'abord l'intérieur, plus sombre : le fond de la grotte et du toboggan */
export function creux(r, l) {
  const pres = proche(r);
  poly(melange(ton('#2a1a40'), '#0a0c1e', 0.62), BORDS);
  if (pres > 0) dans(BORDS, () => estompe(pres, () => pierre(r, l, 1)));
}
/* puis la roche elle-même, devant l'eau qu'elle retient */
export function montagneDePres(r, l, t) {
  const pres = proche(r),
    peindre = () =>
      dansTous(PLEIN, () => {
        if (pres < 1)
          placer(X0, Y0, K, 0, () => {
            roche(ton);
            rocheDuPhare((c, p) => poly(ton(c), p), 0.9);
            algues(ton, t);
          });
        if (pres > 0) estompe(pres, () => dansTous([BORDS, SOMMET], () => pierre(r, l, 0)));
      });
  enImage(PLEIN, pres, peindre);
  /* le sable, en coupe comme la roche */
  poly(melange(NUIT.relief, NUIT.creux, 0.2), PLAGE);
  if (pres > 0) estompe(pres, () => dans(PLAGE, () => maille(r, l)));
  if (r.cx + r.vw > ROC) cote(r, l, pres);
  if (pres > 0.4) {
    tranche(r, l);
    restes(r, l, t);
  }
}
/* de loin, la roche est dans le plan de la carte, et la lanterne n'y touche pas : une seule image suffit */
function enImage(L, pres, peindre) {
  const [a, b, c, d] = cadreDe(L.flat());
  if (pres > 0 || !deLoin(L, 0, 0, 1, '', () => [[a, b, c, d], () => peindre({ cx: a, cy: b, vw: c - a, vh: d - b })])) peindre();
}
/* la côte d'en face : de loin, ses contreforts ; de près, toute sa pierre. Puis la vase du port. */
function cote(r, l, pres) {
  const g = Math.max(r.cx, ROC - 40),
    cadre = { ...r, cx: g, vw: r.cx + r.vw - g };
  enImage(FALAISE, pres, tout => {
    poly(ton('#3f2a50'), FALAISE);
    dans(FALAISE, () => {
      if (pres < 1) pierre(tout || cadre, null, 0, 1);
      if (pres > 0) estompe(pres, () => pierre(cadre, l, 0));
    });
  });
  if (r.cx + r.vw < PORT) return;
  poly(melange(NUIT.relief, NUIT.creux, 0.3), BASSIN);
  if (pres > 0) estompe(pres, () => dans(BASSIN, () => maille(r, l)));
}
const estompe = (a, f) => {
  const { g } = T,
    avant = g.globalAlpha;
  g.globalAlpha = a;
  f();
  g.globalAlpha = avant;
};
