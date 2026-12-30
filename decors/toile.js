/* ═════════════ DES TOILES ═════════════
   Le décor à plat, comme au théâtre. La distance dit seulement où est une toile, et comme elle glisse quand on marche ; ce qu'on y peint n'a ni côté ni dessous : une silhouette, deux tons proches, peu de choses.
   Une toile a son origine (x, y) sur la carte, en mètres ; tout s'y dessine en mètres, y vers le haut. */
import { T, entre, halo, hasard, lumiere, melange, placer, poly } from '../film/dessin.js';
import { cadreDe, deLoin, estLoin } from '../monde/loin.js';
import { PLAN } from '../monde/plan.js';
import { ALGUES } from './plat.js';

/* plus près de l'œil que cela, on ne voit plus rien */
const pres = oe => oe.pres ?? 1;
/* z : à quelle distance ; peindre(d, t). d.p(couleur, points, alpha) ; d.feu(couleur, points) : ce qui brille ; d.voit(a, b) : ce morceau est-il dans l'image ; d.a(z, x, y) : ce point, à une autre distance ; d.lueur(x, y, r) : une fenêtre allumée ;
   fixe : rien n'y bouge, une image suffit, même de près ;
   coulisse : elle s'écarte quand la vue passe devant (monde/plans.js) ;
   style : comment les couleurs se posent (styles.js) ; nuit : une silhouette tout près de nous, presque noire ; rang : quand la peindre, si ce n'est pas à son tour ; ce peut être une fonction, quand cela dépend d'où l'on est */
export const toile = (style, x, y, z, peindre, { nuit = 0, rang = z, coulisse = null, fixe = 0 } = {}) => {
  const tons = new Map(),
    /* une couleur à travers tant de brume, par trentièmes : on ne la mélange qu'une fois */
    ton = (c, brume) => {
      const cle = c + brume;
      let q = tons.get(cle);
      if (!q) tons.set(cle, (q = style.ton(c, brume / 30, nuit)));
      return q;
    },
    envers = P => P.map((v, i) => (i % 2 ? -v : v));
  let profonde = false; // on y peint des choses à d'autres distances
  const moi = {
    get z() {
      return typeof rang === 'function' ? rang() : rang;
    },
    dessin(large, l, t, r) {
      const oe = coulisse ? coulisse(large, r) : large;
      if (z < oe.z + pres(oe)) return;
      const s = oe.S(z),
        brume = Math.round(30 * (1 - Math.exp(-Math.max(0, z - (r.plan ?? PLAN) - 2) / 22))),
        X = oe.X(x, z),
        Y = oe.Y(y, z);
      const passer = outils =>
        peindre(
          {
            /* un point plus près ou plus loin que la toile, là où on le voit dessus */
            a: (q, u, v) => {
              profonde = true;
              const w = Math.max(q, oe.z + pres(oe));
              return [(oe.X(x + u, w) - X) / s, (oe.Y(y, z) - oe.Y(y + v, w)) / s];
            },
            grandeur: q => ((profonde = true), oe.S(q) / s),
            ...outils,
          },
          t,
          r,
        );
      const peinte = () =>
        placer(X, Y, s, 0, () =>
          passer({
            p: (c, P, a) => poly(ton(c, brume), envers(P), a),
            feu: (c, P, a) => poly(c, envers(P), a),
            voit: (a, b) => !T.vue || (b > T.vue[0] - 0.2 && a < T.vue[2] + 0.2),
            lueur: (u, v, r, a = 0.5) => lumiere(() => halo('#ffb454', u, -v, r, a, 6)),
          }),
        );
      /* de loin, son image ; et de près aussi, si rien n'y bouge. On la mesure d'abord : on passe partout, sans rien peindre. */
      if (oe === large && (fixe || estLoin(s))) {
        const cote = profonde ? [((oe.x - x) / (z - oe.z)) * 30, ((oe.y - y) / (z - oe.z)) * 30] : [],
          etat = [brume, ...cote].map(Math.round).join();
        if (
          deLoin(moi, X, Y, s, etat, () => {
            const C = [],
              noter = (c, P) => C.push(...cadreDe(envers(P)));
            passer({ p: noter, feu: noter, voit: () => true, lueur: (u, v, r) => C.push(u - r, -v - r, u + r, r - v) });
            return [cadreDe(C, 0.05), peinte];
          })
        )
          return;
      }
      peinte();
    },
  };
  return moi;
};
export const boite = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
/* un trait large de l */
export const barre = (x0, y0, x1, y1, l) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1,
    [u, v] = [((y1 - y0) / d) * (l / 2), ((x0 - x1) / d) * (l / 2)];
  return [x0 - u, y0 - v, x1 - u, y1 - v, x1 + u, y1 + v, x0 + u, y0 + v];
};
const plusClair = (c, k = 0.12) => melange(c, '#f4e8d8', k),
  plusSombre = (c, k = 0.16) => melange(c, '#241a3c', k);
const memo = f => {
  const vus = new Map();
  return (c, k) => {
    const cle = c + k;
    if (!vus.has(cle)) vus.set(cle, f(c, k));
    return vus.get(cle);
  };
};
/* les mêmes couleurs reviennent à chaque image : on ne les mélange qu'une fois */
const clair = memo(plusClair);
export const sombre = memo(plusSombre);

export const TOIT = '#5a5c8a';
const VITRE = '#2a3a5e',
  FEU = '#ffc878';

/* ── UNE MAISON ── vue de face. c : sa couleur ; h : le mur ; t : le toit ; pignon : le mur monte jusqu'au faîte ; penche : de combien elle s'est inclinée en haut ;
   fen : [x de 0 à 1, y, large, haut, volets, allumée] ; porte : [x, large, haut, couleur] ; poutres : ses pans de bois, l'étage avance au-dessus de la rue ; mer : jusqu'où l'eau est montée, le mur en garde la trace */
export const maison = (d, { x0, x1, y = 0, h, t: faite, c, cle = 1, toit = TOIT, mer = 0, ...o }, t) => {
  if (!d.voit(x0 - 1, x1 + 1)) return;
  const L = x1 - x0,
    pe = o.penche || 0,
    P = (u, v) => [x0 + u * L + (pe * v) / h, y + v],
    pan = (c, a, v, b, w, k) => d.p(c, [...P(a, v), ...P(b, v), ...P(b, w), ...P(a, w)], k),
    m = 1 / L, // un mètre, compté dans sa largeur
    mi = o.sommet ?? 0.5,
    etage = o.etage || (o.poutres ? 2.75 : 0),
    H = i => hasard(cle, i);
  /* la cheminée, derrière le toit : sa souche, sa bavette, ses mitrons */
  if (o.cheminee) {
    const u = o.cheminee,
      [a, v] = P(u, h + faite * (o.pignon ? 1 - Math.abs(u - mi) * 1.9 : 0.8));
    d.p(sombre('#a8655a', 0.12), boite(a - 0.34, v - 1.4, a + 0.34, v + 0.95));
    d.p(sombre('#a8655a', 0.34), boite(a + 0.1, v - 1.4, a + 0.34, v + 0.95));
    d.p(sombre('#a8655a', 0.4), boite(a - 0.42, v + 0.85, a + 0.42, v + 1));
    for (const e of [-0.18, 0.16])
      d.p('#8f5a4c', [a + e - 0.1, v + 1, a + e + 0.1, v + 1, a + e + 0.07, v + 1.32, a + e - 0.07, v + 1.32]);
  }
  /* le mur, sa trace de mer, son pied de pierre */
  if (o.pignon) d.p(c, [...P(0, -0.4), ...P(1, -0.4), ...P(1, h), ...P(mi, h + faite), ...P(0, h)]);
  else pan(c, 0, -0.4, 1, h + 0.1);
  const eau = mer - y;
  if (eau > 0.3) {
    /* l'enduit a bu : plus sombre jusqu'à cette ligne, la même pour toute la ville */
    const bord = [];
    for (let i = 0; i <= 8; i++) bord.push(...P(1 - i / 8, eau + 0.1 * (H(i) - 0.5)));
    d.p(melange(sombre(c, 0.2), '#3f5a5c', 0.16), [...P(0, -0.4), ...P(1, -0.4), ...bord]);
    d.p(clair(c, 0.1), [...bord, ...bord.map((v, i, a) => a[i % 2 ? a.length - i : a.length - 2 - i] + (i % 2 ? 0.05 : 0))], 0.5);
  }
  /* là où l'enduit est tombé, on voit les pierres */
  for (let i = 0; i < 2; i++) {
    const u = 0.1 + 0.8 * H(i + 30),
      v = 0.9 + (h - 2) * H(i + 33),
      a = 0.35 + 0.35 * H(i + 36);
    if ((o.fen || []).some(([q, w, l, k]) => Math.abs(q - u) * L < a + l && v > w - 0.5 && v < w + k + 0.4)) continue;
    if (o.porte && Math.abs(o.porte[0] - u) * L < 1.3 && v < o.porte[2] + 0.5) continue;
    const e = (q, w) => P(u + q * a * m, v + w * a);
    d.p(
      sombre(c, 0.24),
      [...e(-1, -0.1), ...e(-0.5, -0.55), ...e(0.5, -0.4), ...e(1, 0.1), ...e(0.4, 0.5), ...e(-0.6, 0.42)],
      0.8,
    );
    d.p(sombre(c, 0.08), [...e(-0.6, -0.12), ...e(-0.1, -0.14), ...e(-0.12, 0.16), ...e(-0.55, 0.14)], 0.8);
    d.p(sombre(c, 0.08), [...e(0.02, -0.1), ...e(0.6, -0.04), ...e(0.5, 0.2), ...e(0, 0.18)], 0.8);
  }
  pan(sombre(c, 0.3), 0, -0.4, 1, 0.55);
  pan(sombre(c, 0.16), 0, 0.55, 1, 0.64);
  if (!o.poutres) {
    /* les pierres d'angle, l'une longue, l'autre courte ; un bandeau marque l'étage */
    const p = sombre(clair(c, 0.22), 0.06);
    for (let v = 0.7, i = 0; v < h - 0.4; v += 0.42, i++)
      for (const s of [0, 1]) {
        const l = (i % 2 ? 0.44 : 0.28) * m;
        pan(p, s ? 1 - l : 0, v, s ? 1 : l, v + 0.38, v < eau ? 0.35 : 0.7);
      }
  }
  if (o.poutres) {
    /* l'étage avance sur la rue : ses solives, et l'ombre qu'il porte */
    const b = sombre(c, 0.5),
      montants = [0.02, 0.98, mi, mi / 2, (1 + mi) / 2];
    pan(sombre(c, 0.3), 0, etage - 0.62, 1, etage - 0.12);
    for (let u = 0.04; u < 0.98; u += 0.62 * m) pan(b, u, etage - 0.24, u + 0.2 * m, etage - 0.02);
    for (const [q, r, w, z] of [
      [-0.02, etage + 0.06, 1.02, etage + 0.06],
      [0, h - 0.05, 1, h - 0.05],
      ...montants
        .filter(u => !(o.fen || []).some(([q, v, l]) => v > etage && v < h && Math.abs(q - u) * L < l / 2 + 0.15))
        .map(u => [u, etage, u, h]),
      ...(o.pignon
        ? [
            [mi, h + faite * 0.62, mi, h + faite - 0.3],
            [mi * 0.42, h + faite * 0.36, 1 - (1 - mi) * 0.42, h + faite * 0.36],
          ]
        : []),
      [0.03, etage, 0.13, h],
      [0.97, etage, 0.87, h],
    ])
      d.p(b, barre(...P(q, r), ...P(w, z), 0.16));
  }
  /* le toit : ses rangs, son faîte, la gouttière, et l'ombre qu'il jette sur le mur */
  if (o.pignon) {
    const s = P(mi, h + faite + 0.34);
    for (const k of [0, 1]) {
      const [a, e] = [P(k, h - 0.5), P(k, 0)[0] + pe + (k ? 0.42 : -0.42)];
      d.p(sombre(c, 0.3), [...a, ...P(mi, h + faite - 0.45), ...P(mi, h + faite - 0.1), ...P(k, h - 0.12)], 0.6);
      d.p(k ? sombre(toit, 0.16) : toit, [...a, e, y + h - 0.46, ...s, ...P(mi, h + faite - 0.2)]);
      d.p(clair(toit, 0.1), [e, y + h - 0.46, ...s, s[0], s[1] - 0.1, e + (k ? -0.04 : 0.04), y + h - 0.54]);
    }
  } else {
    const [a, b] = [P(0, h), P(1, h)],
      g = [a[0] - 0.32, a[1] - 0.1],
      r = [b[0] + 0.32, b[1] - 0.1],
      G = [a[0] + 0.45, a[1] + faite],
      R = [b[0] - 0.45, b[1] + faite],
      /* le faîte a un peu plié avec le temps */
      creux = u => -0.14 * Math.sin(Math.PI * u),
      en = (u, k) => [entre(entre(g[0], r[0], u), entre(G[0], R[0], u), k), entre(g[1], G[1], k) + creux(u) * k];
    pan(sombre(c, 0.26), 0, h - 0.5, 1, h - 0.06, 0.75);
    d.p(toit, [...g, ...r, ...R, ...en(0.75, 1), ...en(0.5, 1), ...en(0.25, 1), ...G]);
    for (const k of [0.24, 0.46, 0.68, 0.88])
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.7 * hasard(cle + k * 50, i)) / 4;
        d.p(sombre(toit, 0.16), barre(...en(u, k), ...en(Math.min(1, u + 0.1 + 0.16 * hasard(cle + i, k * 50)), k), 0.05));
      }
    for (let i = 0; i < 4; i++) d.p(clair(toit, 0.14), barre(...en(i / 4, 1), ...en((i + 1) / 4, 1), 0.12));
    d.p(sombre(toit, 0.42), [...g, ...r, r[0] - 0.04, r[1] - 0.14, g[0] + 0.04, g[1] - 0.14]);
    /* la descente, le long du mur */
    const u = H(50) < 0.5 ? 0.06 : 0.94;
    d.p(sombre(toit, 0.42), barre(...P(u, 0.3), ...P(u, h - 0.1), 0.09));
  }
  /* une lucarne : ses joues, son petit toit */
  if (o.lucarne) {
    const [a, v] = P(o.lucarne, h + faite * 0.2);
    d.p(sombre(toit, 0.34), [a - 0.6, v - 0.06, a + 0.86, v - 0.06, a + 0.6, v + 1.05, a - 0.6, v + 1.05]);
    d.p(clair(c, 0.05), [a - 0.58, v, a + 0.58, v, a + 0.58, v + 1.1, a, v + 1.6, a - 0.58, v + 1.1]);
    d.p(toit, [a - 0.82, v + 0.94, a, v + 1.7, a, v + 1.95, a - 0.9, v + 1.08]);
    d.p(sombre(toit, 0.16), [a + 0.82, v + 0.94, a, v + 1.7, a, v + 1.95, a + 0.9, v + 1.08]);
    fenetre(d, [a, v + 0.2, 0.6, 0.86], c, o.feu, 0, cle);
  }
  (o.fen || []).forEach(([u, v, l, k, volets, feu], i) => fenetre(d, [...P(u, v), l, k], c, feu, volets, cle * 7 + i));
  if (o.porte) porte(d, P(o.porte[0], 0), o.porte, c);
  if (o.algues) pendre(d, x0, x1, P(0, h)[1] - 0.24, o.algues, cle, t);
};
/* une porte : deux marches usées, un encadrement de pierre, des planches, une petite vitre au-dessus */
function porte(d, [a, v], [, l, h, k], c) {
  const p = clair(c, 0.2),
    w = l / 2,
    z = h - l * 0.3,
    arc = e => [
      a - w - e,
      v,
      a + w + e,
      v,
      a + w + e,
      v + z,
      a + (w + e) * 0.6,
      v + h - 0.06 + e,
      a,
      v + h + 0.08 + e,
      a - (w + e) * 0.6,
      v + h - 0.06 + e,
      a - w - e,
      v + z,
    ];
  d.p(p, arc(0.17));
  d.p(sombre(k, 0.46), arc(0));
  /* le vantail est au fond : le haut et la gauche restent dans l'ombre */
  const [g, r] = [a - w + 0.09, a + w];
  d.p(k, [g, v, r, v, r, v + z - 0.24, g, v + z - 0.24]);
  d.p(VITRE, [
    g,
    v + z - 0.14,
    r,
    v + z - 0.14,
    r,
    v + z - 0.02,
    a + w * 0.6,
    v + h - 0.14,
    a,
    v + h - 0.02,
    a - w * 0.6,
    v + h - 0.14,
    g,
    v + z - 0.02,
  ]);
  for (let i = 1; i < 4; i++) d.p(sombre(k, 0.26), barre(g + ((r - g) * i) / 4, v, g + ((r - g) * i) / 4, v + z - 0.24, 0.025));
  for (const e of [0.42, z - 0.62]) d.p(sombre(k, 0.4), boite(g, v + e, r - 0.22, v + e + 0.07));
  d.p('#d9a04a', boite(r - 0.2, v + h * 0.42, r - 0.12, v + h * 0.42 + 0.08));
  d.p(sombre(p, 0.12), boite(a - w - 0.3, v - 0.02, a + w + 0.3, v + 0.1));
  d.p(sombre(p, 0.3), boite(a - w - 0.42, v - 0.4, a + w + 0.42, v - 0.02));
}
/* une fenêtre. x : son milieu ; y : son appui. Un linteau, un appui, et la vitre au fond de l'épaisseur du mur */
export function fenetre(d, [x, y, l, h], c, feu = 0, volets = 0, cle = 1) {
  const a = l / 2,
    pierre = clair(c, 0.2);
  d.p(pierre, boite(x - a - 0.11, y - 0.02, x + a + 0.11, y + h + 0.02));
  d.p(pierre, [x - a - 0.2, y + h, x + a + 0.2, y + h, x + a + 0.14, y + h + 0.2, x - a - 0.14, y + h + 0.2]);
  d.p(sombre(c, 0.5), boite(x - a, y, x + a, y + h));
  const [g, r, bas, haut] = [x - a + 0.07, x + a, y, y + h - 0.09],
    croix = feu ? '#8a5a44' : sombre(c, 0.22);
  feu ? d.feu(FEU, boite(g, bas, r, haut)) : d.p(VITRE, boite(g, bas, r, haut));
  /* un peu de ciel dans la vitre */
  if (!feu) d.p('#4a5f86', [g, haut, g + (r - g) * 0.5, haut, g, haut - h * 0.4], 0.5);
  const trait = (...b) => (feu ? d.feu(croix, b) : d.p(croix, b));
  trait(...boite((g + r) / 2 - 0.035, bas, (g + r) / 2 + 0.035, haut));
  for (const v of h > 1 ? [0.34, 0.67] : [0.5]) trait(...boite(g, entre(bas, haut, v) - 0.022, r, entre(bas, haut, v) + 0.022));
  d.p(clair(c, 0.28), boite(x - a - 0.2, y - 0.13, x + a + 0.2, y));
  d.p(sombre(c, 0.3), boite(x - a - 0.16, y - 0.2, x + a + 0.16, y - 0.13), 0.7);
  if (!volets) return;
  /* ses volets : ouverts contre le mur ; l'un pend parfois de travers */
  const w = l * 0.5,
    casse = hasard(cle, 5) < 0.07 ? (hasard(cle, 6) < 0.5 ? -1 : 1) : 0;
  for (const s of [-1, 1]) {
    const u = x + s * (a + 0.09),
      p = casse === s ? 0.13 * s : 0,
      e = (q, v) => [u + s * q * w - p * (v - 1) * h, y - 0.02 + v * (h + 0.04) - (p ? 0.1 + 0.12 * q : 0)];
    d.p(volets, [...e(0, 0), ...e(1, 0), ...e(1, 1), ...e(0, 1)]);
    for (const v of [0.16, 0.76]) d.p(sombre(volets, 0.3), [...e(0, v), ...e(1, v), ...e(1, v + 0.07), ...e(0, v + 0.07)]);
    d.p(sombre(volets, 0.3), [...e(0.48, 0), ...e(0.53, 0), ...e(0.53, 1), ...e(0.48, 1)], 0.7);
  }
}
/* ce que la mer a laissé pendu : quelques rubans, qui bougent à peine */
export function pendre(d, x0, x1, y, n, cle, t) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * ((i + 0.2 + 0.6 * hasard(cle, i)) / n),
      h = 0.4 + 1.1 * hasard(cle, i + 20) ** 2,
      w = 0.09 + 0.06 * hasard(cle, i + 40),
      v = 0.07 * h * Math.sin(t * 0.7 + cle + i * 1.7);
    d.p(ALGUES[Math.floor(hasard(cle, i + 60) * ALGUES.length)], [
      x - w,
      y,
      x + w,
      y,
      x + w * 0.7 + v * 0.5,
      y - h * 0.6,
      x + v,
      y - h,
    ]);
  }
}

/* ── LES TOITS, AU LOIN ── une rangée de silhouettes qui se touchent, de x0 à x1 ; monte(x) : le sol ; bas : jusqu'où elles descendent */
export const toits = (d, x0, x1, monte, cle, { c = '#9a86a4', toit = TOIT, bas = 14, l = 4.4, h = 5 } = {}) => {
  let x = x0;
  for (let i = 0; x < x1; i++) {
    const w = l * (0.7 + 0.6 * hasard(cle, i)),
      y = monte(x + w / 2),
      H = y + h * (0.7 + 0.6 * hasard(cle, i + 50)),
      f = 1.5 + 1.8 * hasard(cle, i + 90),
      mur = hasard(cle, i + 130) < 0.5 ? c : sombre(c, 0.08);
    if (d.voit(x - 1, x + w + 1)) {
      const u = x + w * (0.25 + 0.5 * hasard(cle, i + 170));
      d.p(sombre(mur, 0.2), boite(u - 0.3, H, u + 0.3, H + f + 0.7));
      if (hasard(cle, i + 210) < 0.45) {
        d.p(mur, [x, y - bas, x + w, y - bas, x + w, H, x + w / 2, H + f + 0.8, x, H]);
        d.p(toit, [
          x - 0.3,
          H - 0.3,
          x,
          H - 0.4,
          x + w / 2,
          H + f + 0.5,
          x + w,
          H - 0.4,
          x + w + 0.3,
          H - 0.3,
          x + w / 2,
          H + f + 1.1,
        ]);
      } else {
        d.p(mur, boite(x, y - bas, x + w, H + 0.1));
        d.p(toit, [x - 0.25, H, x + w + 0.25, H, x + w - 0.4, H + f, x + 0.4, H + f]);
      }
      /* deux ou trois fenêtres, éteintes */
      for (let k = 0; k < 3; k++)
        if (hasard(cle, i * 3 + k + 300) < 0.7) {
          const a = x + w * (0.24 + 0.26 * k);
          d.p(VITRE, boite(a - 0.26, H - 1.9, a + 0.26, H - 1), 0.8);
        }
    }
    x += w;
  }
};
/* un clocher : sa flèche, et le vide où pend la cloche */
export const clocher = (d, x, y, h, c = '#9a86a4', bas = 12) => {
  d.p(c, boite(x - 1.7, y - bas, x + 1.7, y + h));
  d.p(sombre(c, 0.14), boite(x - 1.95, y + h * 0.62, x + 1.95, y + h * 0.62 + 0.3));
  d.p('#1c2c4c', [x - 0.62, y + h * 0.72, x + 0.62, y + h * 0.72, x + 0.62, y + h * 0.9, x, y + h * 0.97, x - 0.62, y + h * 0.9]);
  d.p('#a8834c', [x - 0.34, y + h * 0.76, x + 0.34, y + h * 0.76, x + 0.2, y + h * 0.88, x - 0.2, y + h * 0.88]);
  d.p(TOIT, [x - 2.05, y + h, x + 2.05, y + h, x + 0.5, y + h + 3.2, x, y + h + 8, x - 0.5, y + h + 3.2]);
};

/* ── POSÉ LÀ ── un tonneau ; une barque couchée, longue de l ; un mât, tout près de nous, avec ses cordes */
export const tonneau = (d, x, y, r = 0.36, c = '#a8765a') => {
  const h = r * 2.4;
  d.p(c, [x - r * 0.82, y, x + r * 0.82, y, x + r, y + h * 0.5, x + r * 0.82, y + h, x - r * 0.82, y + h, x - r, y + h * 0.5]);
  for (const v of [0.2, 0.74]) d.p(sombre(c, 0.4), boite(x - r * 0.95, y + h * v, x + r * 0.95, y + h * v + 0.07));
};
export const barque = (d, x, y, l, penche, c = '#4c7a94') => {
  const [C, S] = [Math.cos(penche), Math.sin(penche)],
    P = L => L.flatMap((v, i, a) => (i % 2 ? [] : [x + (v * C - a[i + 1] * S) * l, y + (v * S + a[i + 1] * C) * l]));
  d.p(c, P([-0.46, 0.27, -0.42, 0.06, -0.3, 0, 0.26, 0, 0.42, 0.1, 0.52, 0.35, 0.2, 0.25, -0.2, 0.23]));
  d.p(sombre(c, 0.3), P([-0.42, 0.06, -0.3, 0, 0.26, 0, 0.42, 0.1, 0.1, 0.075, -0.2, 0.07]));
  d.p('#c98a78', P([-0.47, 0.285, -0.46, 0.235, -0.2, 0.195, 0.2, 0.215, 0.5, 0.3, 0.525, 0.37, 0.2, 0.26, -0.2, 0.24]));
};
export const mat = (d, x, y, h, penche, c = '#6a5a70') => {
  const X = v => x + penche * v,
    v = h * 0.76;
  d.p(c, barre(X(0), y, X(h), y + h, 0.14));
  d.p(c, barre(X(v) - 1.5, y + v - 0.2, X(v) + 1.5, y + v + 0.2, 0.08));
  /* la voile, serrée sur sa vergue */
  d.p(c, [X(v) - 1.4, y + v - 0.16, X(v) - 0.7, y + v - 0.36, X(v) + 0.7, y + v - 0.14, X(v) + 1.4, y + v + 0.2]);
  for (const s of [-1, 1]) d.p(c, barre(X(h * 0.97), y + h * 0.97, x + s * 4.4, y, 0.025));
};
