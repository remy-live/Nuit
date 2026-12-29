/* ═════════════ LA ROCHE, DE PRÈS ═════════════
   De loin, la montagne est faite des grands pans du film. De près, chaque pan est taillé en facettes : une maille irrégulière de triangles, chacun avec sa pente. La lune les éclaire de gauche, la lanterne de là où elle est ;
   une facette tournée vers elle s'allume, sa voisine reste dans l'ombre. Les couleurs viennent des pans du film : de près et de loin, c'est la même pierre. */
import { T, TAU, borne, dans, entre, hasard, melange, poly, rvb } from '../film/dessin.js';
import { CONTOUR, PANS, algues, roche, tonDeLaRoche } from '../film/tableaux/6-reflux.js';
import { rocheDuPhare } from '../film/phare.js';
import { NUIT } from './paysage.js';
import { BAS, ECUEIL, K, LARGEUR, MASSIF, MER, X0, Y0, duPhare, enY, sable } from './plan.js';

const C = 34, // la taille d'une maille
  ton = tonDeLaRoche(NUIT, 1),
  FLAMME = [255, 158, 74],
  CHAUD = [1.7, 1.05, 0.4], // une pierre près de la flamme : son rouge monte, son bleu à peine
  PORTEE = 150; // jusqu'où la lanterne éclaire la pierre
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
  PLAGE = [PIED, BAS + 30, PIED, sable(PIED) - 4];
for (let x = PIED + 17; x < LARGEUR + 700; x += 20) PLAGE.push(x, sable(x));
PLAGE.push(LARGEUR + 700, BAS + 30);
/* la couleur du pan où tombe ce point */
const couleurs = new Map();
function pan(i, j, x, y) {
  const cle = i * 4096 + j;
  let c = couleurs.get(cle);
  if (!c) {
    const u = (x - X0) / K,
      v = (y - Y0) / K;
    if (x > PIED) c = melange(SABLE, NUIT.creux, borne((y - sable(x)) / 170, 0, 0.7));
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
/* la lumière qui tombe ici : de 0 à 1 */
export const lueur = (l, x, y) => (l.lum > 0.02 ? l.lum * Math.max(0, 1 - Math.hypot(l.x - x, l.y - y) / PORTEE) ** 1.6 : 0);
/* une couleur du décor, sous cette lumière */
export const eclaire = (c, k) => rvb(c).map((v, i) => Math.min(255, v * (0.6 + 0.62 * CHAUD[i] * k) + FLAMME[i] * 0.06 * k));

/* le seul endroit où la montagne est creuse */
const CAVITE = [296, 530, 660, 1000];
function maille(r, l, sombre) {
  const [x0, y0, x1, y1] = sombre ? CAVITE : [-1e4, -1e4, 1e4, 1e4],
    i0 = Math.floor(Math.max(r.cx, x0) / C) - 1,
    i1 = Math.ceil(Math.min(r.cx + r.vw, x1) / C) + 1,
    j0 = Math.floor(Math.max(r.cy, y0) / C) - 1,
    j1 = Math.ceil(Math.min(r.cy + r.vh, y1) / C) + 1;
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const a = noeud(i, j),
        b = noeud(i + 1, j),
        c = noeud(i + 1, j + 1),
        d = noeud(i, j + 1);
      facette(a, b, hasard(i, j + 900) < 0.5 ? c : d, 2 * i, j, l, sombre);
      if (hasard(i, j + 900) < 0.5) facette(a, c, d, 2 * i + 1, j, l, sombre);
      else facette(b, c, d, 2 * i + 1, j, l, sombre);
    }
}
function facette(a, b, c, i, j, l, sombre) {
  const x = (a[0] + b[0] + c[0]) / 3,
    y = (a[1] + b[1] + c[1]) / 3,
    [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const n = Math.sign(nz) / (Math.hypot(nx, ny, nz) || 1);
  nx *= n;
  ny *= n;
  nz *= n;
  const lune = -0.5 * nx - 0.55 * ny + 0.67 * nz, // elle est en haut à gauche, un peu vers nous
    p = pan(i + 2048, j + 1024, x, y),
    f = sombre ? 0.4 + 0.12 * lune : 0.66 + 0.48 * lune;
  let k = 0;
  const e = Math.min(0.62, lueur(l, x, y));
  if (e > 0) {
    const [dx, dy, dz] = [l.x - x, l.y - y, 30],
      d = Math.hypot(dx, dy, dz);
    k = e * Math.max(0.12, (nx * dx + ny * dy + nz * dz) / d);
  }
  const { g } = T;
  g.fillStyle = `rgb(${p.map((v, q) => Math.min(255, v * f * (1 + CHAUD[q] * k) + FLAMME[q] * (sombre ? 0.14 : 0.2) * k) | 0)})`;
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
];
const hors = (r, a, m) =>
  Math.max(a.x, a.u) < r.cx - m ||
  Math.min(a.x, a.u) > r.cx + r.vw + m ||
  Math.max(a.y, a.v) < r.cy - m ||
  Math.min(a.y, a.v) > r.cy + r.vh + m;
/* La tranche : là où la roche se termine, elle est taillée. Une rangée de facettes court le long du bord, épaisse sur le dessus, mince sur les parois, mordue sous les surplombs.
   Elle a la couleur du pan qui est dessous, prise par la lune ; elle est d'un seul tenant d'un angle à l'autre. */
const LUNE_HAUTE = '#cdb3cb';
const TRANCHE = [ARETES.filter(a => a.a === MASSIF), ARETES.filter(a => a.a === ECUEIL)].flatMap((L, q) => {
  /* des points tous les tant de pixels, jamais régulièrement ; aux angles, la normale est celle du coin */
  const P = [];
  L.forEach((a, k) => {
    const avant = L[k - 1] || (q ? L.at(-1) : a),
      plage = a.x > PIED + 40 && a.y > 2050,
      n = Math.max(1, Math.round(a.d / (plage ? 24 : 15)));
    for (let i = 0; i < n; i++) {
      const u = i ? (i + (hasard(a.i + q * 999, i) - 0.5) * 0.5) / n : 0;
      let [nx, ny] = i ? [a.nx, a.ny] : [a.nx + avant.nx, a.ny + avant.ny];
      const d = Math.hypot(nx, ny) || 1;
      P.push([entre(a.x, a.u, u), entre(a.y, a.v, u), nx / d, ny / d, a.i * 40 + i, plage]);
    }
  });
  const fond = P.map(([x, y, nx, ny, g]) => {
      const e = entre(1.4, ny < -0.3 ? 8 : 3.4, hasard(g, 11) * 0.7 + 0.3);
      return [x - nx * e, y - ny * e];
    }),
    F = [];
  const n = q ? P.length : P.length - 1;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % P.length,
      [a, b, c, d] = [P[i], P[k], fond[k], fond[i]],
      haut = -(a[3] + b[3]) / 2,
      g = a[4];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 60) continue;
    const x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2,
      base = pan(Math.floor(x / 17) + 2048, Math.floor(y / 34) + 1500, d[0] - a[2] * 6, d[1] - a[3] * 6),
      ton1 = v =>
        haut > 0.25
          ? melange(base, LUNE_HAUTE, v * (a[5] ? 0.7 : 1))
          : haut < -0.3
            ? melange(base, '#0d0a20', 0.62 - v)
            : melange(base, a[2] < 0 ? LUNE_HAUTE : '#1a1230', 0.18 + v * 0.3),
      croise = hasard(g, 13) < 0.5,
      t1 = croise ? [a, b, c] : [a, b, d],
      t2 = croise ? [a, c, d] : [b, c, d];
    [
      [t1, ton1(0.3 + 0.2 * hasard(g, 14))],
      [t2, ton1(0.08 + 0.16 * hasard(g, 15))],
    ].forEach(([t, coul]) => {
      const cx = (t[0][0] + t[1][0] + t[2][0]) / 3,
        cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      F.push({ x, y, coul: coul.map(v => v * 1.5), p: t.flatMap(([u, v]) => [cx + (u - cx) * 1.05, cy + (v - cy) * 1.05]) });
    });
  }
  return F;
});
function tranche(r, l) {
  const [x0, y0, x1, y1] = [r.cx - 20, r.cy - 20, r.cx + r.vw + 20, r.cy + r.vh + 20];
  for (const f of TRANCHE) if (f.x > x0 && f.x < x1 && f.y > y0 && f.y < y1) poly(eclaire(f.coul, lueur(l, f.x, f.y)), f.p);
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
  if (pres > 0) dans(BORDS, () => estompe(pres, () => maille(r, l, 1)));
}
/* puis la roche elle-même, devant l'eau qu'elle retient */
export function montagneDePres(r, l, t) {
  const pres = proche(r),
    { g } = T;
  g.save();
  g.beginPath();
  for (const p of PLEIN) {
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
  }
  g.clip();
  if (pres < 1) {
    g.save();
    g.translate(X0, Y0);
    g.scale(K, K);
    roche(ton);
    rocheDuPhare((c, p) => poly(ton(c), p), 0.9);
    algues(ton, t);
    g.restore();
  }
  if (pres > 0) estompe(pres, () => [BORDS, SOMMET].forEach(p => dans(p, () => maille(r, l, 0))));
  g.restore();
  /* le sable, en coupe comme la roche */
  poly(melange(NUIT.relief, NUIT.creux, 0.2), PLAGE);
  if (pres > 0) estompe(pres, () => dans(PLAGE, () => maille(r, l, 0)));
  if (pres > 0.4) {
    tranche(r, l);
    restes(r, l, t);
  }
}
const estompe = (a, f) => {
  const { g } = T,
    avant = g.globalAlpha;
  g.globalAlpha = a;
  f();
  g.globalAlpha = avant;
};
