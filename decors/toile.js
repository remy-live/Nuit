/* ═════════════ DES TOILES ═════════════
   Le décor à plat, comme au théâtre. La distance dit seulement où est une toile, et comme elle glisse quand on marche ; ce qu'on y peint n'a ni côté ni dessous : une silhouette, deux tons proches, peu de choses.
   Une toile a son origine (x, y) sur la carte, en mètres ; tout s'y dessine en mètres, y vers le haut. */
import { T, entre, halo, hasard, lumiere, melange, placer, poly } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { ALGUES } from './plat.js';

/* z : à quelle distance ; peindre(d, t). d.p(couleur, points, alpha) ; d.feu(couleur, points) : ce qui brille ; d.voit(a, b) : ce morceau est-il dans l'image ; d.a(z, x, y) : ce point, à une autre distance ; d.lueur(x, y, r) : une fenêtre allumée ;
   style : comment les couleurs se posent (styles.js) ; nuit : une silhouette tout près de nous, presque noire ; rang : quand la peindre, si ce n'est pas à son tour */
export const toile = (style, x, y, z, peindre, { nuit = 0, rang = z } = {}) => {
  const tons = new Map(),
    brume = 1 - Math.exp(-Math.max(0, z - PLAN - 2) / 22),
    ton = c => {
      let q = tons.get(c);
      if (!q) tons.set(c, (q = style.ton(c, brume, nuit)));
      return q;
    },
    envers = P => P.map((v, i) => (i % 2 ? -v : v));
  return {
    z: rang,
    dessin(oe, l, t, r) {
      if (z - oe.z < 1) return;
      const s = oe.S(z),
        X = oe.X(x, z),
        { g } = T;
      g.save();
      placer(X, oe.Y(y, z), s, 0, () => {
        style.avant?.(g, Math.hypot(g.getTransform().a, g.getTransform().b));
        peindre(
          {
            p: (c, P, a) => poly(ton(c), envers(P), a),
            feu: (c, P, a) => poly(c, envers(P), a),
            /* un point plus près ou plus loin que la toile, là où on le voit dessus */
            a: (q, u, v) => [(oe.X(x + u, q) - X) / s, (oe.Y(y, z) - oe.Y(y + v, q)) / s],
            grandeur: q => oe.S(q) / s,
            voit: (a, b) => X + b * s > -4 && X + a * s < T.W + 4,
            lueur: (u, v, r, a = 0.5) => lumiere(() => halo('#ffb454', u, -v, r, a, 6)),
          },
          t,
          r,
        );
        style.apres?.(g, brume, T.W / s);
      });
      g.restore();
    },
  };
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
const clair = memo(plusClair),
  sombre = memo(plusSombre);

export const TOIT = '#5a5c8a';
const VITRE = '#2a3a5e',
  FEU = '#ffc878';

/* ── UNE MAISON ── vue de face. c : sa couleur ; h : le mur ; t : le toit ; pignon : le mur monte jusqu'au faîte ; penche : de combien elle s'est inclinée en haut ; fen : [x de 0 à 1, y, large, haut, volets] ; porte : [x, large, haut, couleur] ; poutres : ses pans de bois */
export const maison = (d, { x0, x1, y = 0, h, t: faite, c, cle = 1, toit = TOIT, ...o }, t) => {
  if (!d.voit(x0 - 1, x1 + 1)) return;
  const L = x1 - x0,
    pe = o.penche || 0,
    P = (u, v) => [x0 + u * L + (pe * v) / h, y + v],
    mi = o.sommet ?? 0.5;
  /* la cheminée, derrière le toit */
  if (o.cheminee) {
    const u = o.cheminee,
      b = h + faite * (o.pignon ? 1 - Math.abs(u - mi) * 1.9 : 0.72);
    const [a, v] = P(u, b);
    d.p(sombre(c, 0.24), boite(a - 0.36, v - 1.4, a + 0.36, v + 0.95));
    d.p(sombre(c, 0.36), boite(a - 0.46, v + 0.95, a + 0.46, v + 1.12));
  }
  /* le mur */
  if (o.pignon) d.p(c, [...P(0, -0.4), ...P(1, -0.4), ...P(1, h), ...P(mi, h + faite), ...P(0, h)]);
  else d.p(c, [...P(0, -0.4), ...P(1, -0.4), ...P(1, h + 0.1), ...P(0, h + 0.1)]);
  /* le bas, plus sombre : la pierre sous l'enduit */
  d.p(sombre(c), [...P(0, -0.4), ...P(1, -0.4), ...P(1, 0.85), ...P(0.62, 0.95), ...P(0.3, 0.82), ...P(0, 0.9)]);
  if (o.poutres) {
    const b = sombre(c, 0.34),
      e = o.etage || 2.9;
    for (const [q, r, w, z] of [
      [0, e, 1, e],
      [0, h - 0.05, 1, h - 0.05],
      [0.02, e, 0.02, h],
      [0.98, e, 0.98, h],
      [mi, e, mi, h],
      ...(o.pignon ? [[mi, h, mi, h + faite - 0.3]] : []),
      [0.03, e, 0.17, h],
      [0.97, e, 0.83, h],
    ])
      d.p(b, barre(...P(q, r), ...P(w, z), 0.17));
  }
  /* le toit */
  if (o.pignon) {
    const s = P(mi, h + faite + 0.34);
    d.p(toit, [...P(0, h - 0.5), P(0, 0)[0] - 0.4, y + h - 0.42, ...s, ...P(mi, h + faite - 0.2)]);
    d.p(toit, [...P(1, h - 0.5), P(1, 0)[0] + 0.4 + pe, y + h - 0.42, ...s, ...P(mi, h + faite - 0.2)]);
  } else {
    const [a, b] = [P(0, h), P(1, h)];
    d.p(toit, [
      a[0] - 0.3,
      a[1] - 0.12,
      b[0] + 0.3,
      b[1] - 0.12,
      b[0] - 0.5,
      b[1] + faite,
      (a[0] + b[0]) / 2,
      b[1] + faite - 0.16,
      a[0] + 0.5,
      a[1] + faite,
    ]);
    d.p(sombre(toit, 0.24), [a[0] - 0.3, a[1] - 0.12, b[0] + 0.3, b[1] - 0.12, b[0] + 0.24, b[1] + 0.1, a[0] - 0.24, a[1] + 0.1]);
  }
  /* une lucarne */
  if (o.lucarne) {
    const [a, v] = P(o.lucarne, h + faite * 0.24);
    d.p(clair(c, 0.05), [a - 0.6, v, a + 0.6, v, a + 0.6, v + 1.1, a, v + 1.7, a - 0.6, v + 1.1]);
    d.p(sombre(toit, 0.2), [
      a - 0.82,
      v + 0.95,
      a - 0.6,
      v + 0.95,
      a,
      v + 1.55,
      a + 0.6,
      v + 0.95,
      a + 0.82,
      v + 0.95,
      a,
      v + 1.85,
    ]);
    fenetre(d, [a, v + 0.22, 0.56, 0.8], c, o.feu);
  }
  for (const [u, v, l, H, volets, feu] of o.fen || []) fenetre(d, [...P(u, v), l, H], c, feu, volets);
  if (o.porte) {
    const [u, l, H, k] = o.porte,
      [a, v] = P(u, 0),
      arc = (q, e) => {
        const w = l / 2 + e,
          z = H - l * 0.42;
        return [
          a - w,
          v,
          a + w,
          v,
          a + w,
          v + z,
          a + w * 0.72,
          v + z + q * 0.72,
          a,
          v + z + q,
          a - w * 0.72,
          v + z + q * 0.72,
          a - w,
          v + z,
        ];
      };
    d.p(clair(c, 0.16), arc(l * 0.42 + 0.16, 0.16));
    d.p(k, arc(l * 0.42, 0));
    d.p(sombre(k, 0.3), boite(a - 0.02, v, a + 0.02, v + H));
    d.p('#d9a04a', boite(a + l * 0.24, v + H * 0.42, a + l * 0.24 + 0.09, v + H * 0.42 + 0.09));
  }
  if (o.algues) pendre(d, x0, x1, P(0, h)[1] - 0.1, o.algues, cle, t);
};
/* le tour d'une maison : ce qu'elle cache */
export const contour = ({ x0, x1, y = 0, h, t, pignon, penche = 0, sommet = 0.5 }) => {
  const haut = pignon
    ? [entre(x0, x1, sommet) + (penche * (h + t)) / h, y + h + t]
    : [x1 + penche - 0.5, y + h + t, x0 + penche + 0.5, y + h + t];
  return [x0, y - 0.4, x1, y - 0.4, x1 + penche, y + h, ...haut, x0 + penche, y + h];
};
/* x : son milieu ; y : son appui */
function fenetre(d, [x, y, l, h], c, feu = 0, volets = 0) {
  const a = l / 2;
  d.vitres?.push([x, y, l, h]);
  if (volets)
    for (const s of [-1, 1]) {
      const [q, r] = [x + s * (a + 0.08), x + s * (a + 0.08 + l * 0.48)];
      d.p(volets, boite(Math.min(q, r), y - 0.02, Math.max(q, r), y + h + 0.02));
    }
  d.p(clair(c, 0.16), boite(x - a - 0.09, y - 0.02, x + a + 0.09, y + h + 0.09));
  const croix = sombre(c, 0.1);
  feu ? d.feu(FEU, boite(x - a, y, x + a, y + h)) : d.p(VITRE, boite(x - a, y, x + a, y + h));
  d.p(croix, boite(x - 0.03, y, x + 0.03, y + h));
  d.p(croix, boite(x - a, y + h * 0.6 - 0.03, x + a, y + h * 0.6 + 0.03));
  d.p(clair(c, 0.22), boite(x - a - 0.16, y - 0.12, x + a + 0.16, y));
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
