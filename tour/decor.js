/* ═════════════ AUTOUR DU PHARE, CE QU'ON VOIT ═════════════
   Ici, la tour est un vrai volume : des pans, posés autour d'un axe, vus d'où l'on est. Doriane reste devant ; c'est le phare, la mer et le ciel qui tournent.
   Un point se dit (d, r, y) : en degrés autour de la tour, à quelle distance de l'axe, à quelle hauteur. Tout le reste en découle. */
import { FOYER, Oeil, ciel, etoiles, mer } from '../film/ciel.js';
import { T, borne, dans, entre, halo, hasard, lumiere, melange, placer, poly, rond, trait } from '../film/dessin.js';
import { K, PHARE, PARVIS, Y0 } from '../monde/plan.js';
import { rayonner, sousLaLune } from '../monde/clarte.js';
import { NUIT, dansLImage } from '../monde/paysage.js';
import { viser } from '../monde/vue.js';
import { AU_VENT, BORD_GALERIE, BARREAUX, GALERIE, LUNE, MANCHES, PAS, SOCLE, cap, marches, mur, ou, rayon } from './plan.js';

const RAD = Math.PI / 180,
  PRES = { vh: 196, recul: 620 }, // la vue d'ordinaire : sa hauteur, et à quelle distance d'elle on se tient
  VH_LOIN = 1050; // et quand on recule jusqu'à voir le phare entier
/* où l'on est : de quel côté de la tour (d), à quelle hauteur (y), à quelle distance d'elle (recul), et où passe l'axe dans le monde déroulé (x) */
const V = { d: 0, y: 0, x: 0, r: 168, recul: PRES.recul };
/* la perspective : ce qui est devant grandit et s'écarte de l'horizon ; à la distance où elle marche, rien ne change */
const pt = (d, r, y) => {
  const a = (d - V.d) * RAD,
    s = V.recul / (V.recul + V.r - r * Math.cos(a));
  return [V.x + r * Math.sin(a) * s, V.y + (y - V.y) * s];
};
/* de face 1, de profil 0, derrière -1 */
const face = d => Math.cos((d - V.d) * RAD);

/* ── LA VUE ── */
export function cadrer(e, r, P, k) {
  const d = cap(P.x + P.f * 8 + P.vx * 0.1),
    y = P.y - 34 + borne(P.vy, -60, 200) * 0.12,
    v = (r.saut || !e.vue || Math.abs(e.vue.d - d) > 60 ? null : e.vue) || { d, y },
    a = Math.min(1, 0.075 * k);
  e.vue = { d: entre(v.d, d, a), y: entre(v.y, y, a) };
  viser(r, k, {
    x: ou(e.vue.d),
    y: e.vue.y,
    vh: PRES.vh,
    vif: 1,
    /* de loin, on est au-dessus des vagues, où que soit la mer */
    tout: { x: ou(e.vue.d), y: e.mer - 160 - VH_LOIN / 4, vh: VH_LOIN },
  });
  /* on recule pour de bon : plus le cadre est haut, plus on est loin. L'œil quitte sa hauteur à elle, et passe au-dessus des vagues. */
  const loin = borne((r.vh - PRES.vh) / (VH_LOIN - PRES.vh), 0, 1);
  Object.assign(V, {
    d: e.vue.d,
    y: entre(e.vue.y + 6, Math.min(e.vue.y + 6, e.mer - 160), loin),
    x: ou(e.vue.d),
    r: rayon(e.vue.d),
    recul: (PRES.recul * r.vh) / PRES.vh,
  });
}

/* ── LA LUMIÈRE ── à plat, comme dans le film : le phare n'a qu'une clarté à la fois, un peu plus vive du côté de la lune. La lanterne rattrape ce qui est près d'elle. */
const clarte = d => 0.24 * Math.max(0, Math.cos((d - LUNE) * RAD));
let lampe = { d: 0, y: 0, k: 0 };
const vue = l => (lampe = { d: cap(l.x), y: l.y, k: l.lum });
const proche = (d, y) => {
  if (lampe.k < 0.03) return 0;
  const u = (((d - lampe.d + 540) % 360) - 180) * RAD * V.r,
    q = 1 - Math.hypot(u, (y - lampe.y) * 0.9) / 92;
  return q <= 0 ? 0 : (Math.ceil(q * 6) / 6) ** 1.3 * lampe.k;
};
/* c : la couleur en plein jour ; d, y : où c'est ; dessus : cela regarde le ciel */
const ton = (c, d, y, dessus = 0) => {
  const nuit = sousLaLune(c, dessus ? 0.5 : clarte(V.d)),
    f = proche(d, y);
  return f ? melange(nuit, melange(c, '#ffb765', 0.3), f * 0.85) : nuit;
};

/* ── LA TOUR ── des assises de pierre peinte. On ne peint que les pans qu'on voit. */
const COTES = 20,
  LARGE = 360 / COTES,
  ASSISE = 12.3;
const BANDES = ['#ff7a4c', '#ffe2c2'];
const BANDE = 4.2 * K; // la hauteur d'une bande de couleur
/* un pan courbe, du degré a au degré b, plaqué sur le mur */
const panneau = (c, a, b, y0, y1, r0 = mur, n = 1, alpha = 1) => {
  const p = [],
    R = typeof r0 === 'function' ? r0 : () => r0;
  for (let i = 0; i <= n; i++) p.push(...pt(entre(a, b, i / n), R(y0), y0));
  for (let i = n; i >= 0; i--) p.push(...pt(entre(a, b, i / n), R(y1), y1));
  poly(c, p, alpha);
};
/* ce qui est dans l'image, et que la mer n'a pas encore couvert */
const visible = (r, e) => {
  const y0 = r.cy - 20,
    y1 = Math.min(r.cy + r.vh + 20, e.mer + 10);
  return (a, b) => b > y0 && a < y1;
};
/* jusqu'à quel degré on voit le mur, de part et d'autre : là où il fuit */
const flanc = y => Math.acos(mur(y) / (V.recul + V.r)) / RAD;
function tour(e, vu, t, l) {
  const uni = c => sousLaLune(c, clarte(V.d)),
    bande = (c, y0, y1) => vu(y1, y0) && panneau(uni(c), V.d - flanc(y0), V.d + flanc(y0), y0, y1, mur, 24);
  /* le granit, puis un enduit lisse, en larges bandes : une couleur, d'un bord à l'autre */
  bande('#7c5a72', SOCLE + 0.5 + 16 * ASSISE, SOCLE + 0.5);
  for (let q = 0, haut = SOCLE; haut > GALERIE; q++) {
    const y0 = haut;
    haut = Math.max(GALERIE, SOCLE - (q + 1) * BANDE);
    bande(BANDES[q % 2], y0, haut);
  }
  /* ce qui est posé dessus tourne avec lui, et dit qu'on avance */
  for (let i = Math.floor((V.d - 90) / LARGE); i <= Math.ceil((V.d + 90) / LARGE); i++) {
    const d = (i + 0.5) * LARGE,
      j = ((i % COTES) + COTES) % COTES;
    if (face(d) < 0.12) continue;
    /* quelques pierres du granit, à peine plus claires */
    for (let q = 0; q < 16; q++) {
      const y1 = SOCLE + 0.5 + q * ASSISE;
      if (hasard(j, q) < 0.22 && vu(y1, y1 + ASSISE))
        panneau(uni('#93708a'), i * LARGE + 1, (i + 1) * LARGE - 1, y1 + ASSISE - 1.5, y1 + 1.5, mur, 2, 0.3);
    }
    /* par endroits, l'enduit s'est écaillé : on voit la pierre dessous */
    if (hasard(j, 71) < 0.5) {
      const h = Math.round(entre(3, (SOCLE - GALERIE) / 7 - 4, hasard(j, 72)));
      for (let q = 0; q < 3; q++) {
        const y0 = SOCLE - (h + q) * 7,
          a = i * LARGE + 2 + (q % 2) * 3.4;
        if (!vu(y0 - 7, y0)) continue;
        for (let k = 0; k < 2 - (q === 2); k++)
          panneau(uni('#8a5f72'), a + k * 6.8, a + k * 6.8 + 6.3, y0 - 0.5, y0 - 6.4, h => mur(h) + 0.2, 1, 0.4);
      }
    }
    /* des coulures de sel et de rouille */
    if (hasard(j, 7) < 0.55) {
      const y = entre(SOCLE - 40, GALERIE + 60, hasard(j, 8)),
        h = 26 + hasard(j, 9) * 60;
      if (vu(y, y + h)) panneau(hasard(j, 5) < 0.5 ? '#ffe9d6' : '#3a1420', d - 1.4, d + 0.8, y + h, y, mur, 1, 0.1);
    }
  }
  /* la lanterne, sur le mur : des ronds de lumière, comme partout dehors */
  if (l.lum > 0.02) {
    const [y0, y1] = [Math.max(GALERIE, l.y - 130), l.y + 130],
      bord = s => [y0, (y0 + y1) / 2, y1].map(y => pt(V.d + s * flanc(y), mur(y), y));
    dans([...bord(-1), ...bord(1).reverse()].flat(), () => rayonner(l, t, 0.78));
  }
  /* le rebord du granit : on y marche */
  anneau('#93708a', mur(SOCLE - 1), mur(SOCLE + 1), SOCLE, 0, vu);
  for (const [d, y] of FENETRES) fenetre(d, y, vu);
  porte(vu);
  lanterne(vu, t);
}
/* une couronne à plat, autour de la tour : dessus quand on la voit d'en haut, dessous sinon */
function anneau(c, r0, r1, y, epais, vu, de = -90, a = 90) {
  if (!vu(y - 30, y + epais + 30)) return;
  const n = 18,
    pas = (a - de) / n;
  for (let i = 0; i < n; i++) {
    const u = V.d + de + i * pas,
      v = u + pas;
    poly(ton(c, u, y, y > V.y ? 1 : 0), [...pt(u, r0, y), ...pt(v, r0, y), ...pt(v, r1, y), ...pt(u, r1, y)]);
    if (epais) panneau(ton(c, u, y), u, v, y + epais, y, r1);
  }
}
/* celles de la carte, et d'autres : dedans, l'escalier tourne aussi */
const FENETRES = [
  ...PHARE.fenetres.map(([u, v]) => [Math.asin((u * K) / mur(Y0 + v * K)) / RAD, Y0 + v * K]),
  [118, -60],
  [205, -170],
  [262, -300],
  [80, -290],
];
function fenetre(d0, y, vu) {
  const d = d0 + 360 * Math.round((V.d - d0) / 360);
  if (face(d) < 0.05 || !vu(y - 26, y + 26)) return;
  const l = r => (r / mur(y) / RAD) * 1;
  panneau(ton('#54303a', d, y), d - l(14), d + l(14), y + 24, y - 24, h => mur(h) + 1.5);
  panneau(melange('#120a24', '#ff9d55', 0.2), d - l(9), d + l(9), y + 19, y - 18, h => mur(h) + 1.6);
  panneau(melange('#120a24', '#ff9d55', 0.34), d - l(9), d - l(2), y + 6, y - 18, h => mur(h) + 1.7);
  for (const [a, b, u, v] of [
    [-1, 1, 19, -18],
    [-9, 9, 1, -1],
  ])
    panneau(ton('#8d5a48', d, y), d + l(a), d + l(b), y + u, y + v, h => mur(h) + 1.8);
  panneau(ton('#a98299', d, y, 1), d - l(16), d + l(16), y + 27, y + 23, h => mur(h) + 5);
}
/* la porte de fer. La mer est derrière elle. */
function porte(vu) {
  const d = 360 * Math.round(V.d / 360);
  if (face(d) < 0.05 || !vu(60, PARVIS.y)) return;
  const l = r => r / mur(PARVIS.y) / RAD,
    arc = (q, h, c, e) => {
      const p = [];
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI;
        p.push(...pt(d - l(Math.cos(a) * q), mur(PARVIS.y - h) + e, PARVIS.y - h - Math.sin(a) * q));
      }
      poly(c, [...pt(d - l(q), mur(PARVIS.y) + e, PARVIS.y), ...p, ...pt(d + l(q), mur(PARVIS.y) + e, PARVIS.y)]);
    };
  arc(21, 26, ton('#93708a', d, 90), 1);
  arc(14, 26, ton('#96493a', d, 90), 1.5);
  for (const h of [12, 29])
    panneau(ton('#5a2a22', d, 90), d - l(14), d + l(14), PARVIS.y - h, PARVIS.y - h - 3, () => mur(PARVIS.y - h) + 2);
  const [x, y] = pt(d, mur(PARVIS.y - 32) + 2, PARVIS.y - 21);
  rond(ton('#d9a04a', d, 80), x, y, 4.4);
  rond(ton('#7d3a2c', d, 80), x, y, 3.2);
}
/* la galerie, le verre de la lanterne, sa coupole */
function lanterne(vu, t) {
  const [v, haut] = PHARE.verre,
    r = v * K,
    y1 = Y0 + haut * K;
  if (!vu(y1 - 80, GALERIE + 30)) return;
  /* les consoles et le dessous de la galerie */
  const G = [];
  for (let i = -9; i < 9; i++) G.push([Math.abs(i + 0.5), V.d + i * 10]);
  G.sort((a, b) => b[0] - a[0]);
  for (const [, u] of G) {
    panneau(ton('#4a2c56', u, GALERIE), u, u + 10, GALERIE, y1, r);
    panneau(ton('#2c4a6c', u, GALERIE), u + 0.8, u + 9.2, GALERIE - 6, y1 + 6, r + 0.4);
    if (hasard(Math.round(u / 10), 3) < 0.4) panneau('#9fc6dc', u + 2, u + 4.4, GALERIE - 8, y1 + 8, r + 0.6, 1, 0.12);
  }
  const top = Y0 + PHARE.coupole * K,
    bord = r + 0.4 * K,
    mi = y1 - 1.9 * K;
  for (const [, u] of G) {
    panneau(ton('#e8623f', u, y1), u, u + 10, y1, mi, y => entre(bord, r * 0.7, (y1 - y) / (y1 - mi)));
    panneau(ton('#d9563a', u, y1), u, u + 10, mi, top, y => entre(r * 0.7, 14, (mi - y) / (mi - top)));
  }
  trait('#1a0c28', ...pt(V.d, 0, top), 2.6, ...pt(V.d, 0, top - 56), 0.9);
}

/* ── LES PAS ── une dalle : le dessus ou le dessous, la tranche, et les deux bouts */
const MATIERES = {
  granit: ['#93708a', '#6b4a63', 14],
  pierre: ['#a07c92', '#6b4a63', 9],
  bois: ['#b07a4c', '#6d4632', 4],
  fer: ['#7a6a80', '#40304c', 3.5],
  galerie: ['#6a4a72', '#3a2246', 12],
};
function dalle([a, b, y0, y1, quoi], sens, L, vu) {
  const M = MATIERES[quoi];
  if (!M || !vu(Math.min(y0, y1) - 10, Math.max(y0, y1) + 30)) return;
  const [clair, sombre, e] = M,
    pente = y0 !== y1,
    n = pente ? marches([a, b, y0, y1]).length : Math.max(1, Math.round((b - a) / (quoi === 'bois' ? 4.6 : 9))),
    Y = i => entre(y0, y1, i / n);
  for (let i = 0; i < n; i++) {
    const u = entre(a, b, i / n),
      v = entre(a, b, (i + 1) / n),
      m = (u + v) / 2,
      f = face(m);
    if (Math.sign(f + 0.02) !== sens || Math.abs(m - V.d) > 190) continue;
    /* un escalier : chaque marche est à plat, au milieu de sa pente */
    const y = pente ? (Y(i) + Y(i + 1)) / 2 : y0,
      bord = quoi === 'galerie' ? BORD_GALERIE : rayon(m) + 9,
      dedans = quoi === 'galerie' ? 70 : quoi === 'pierre' ? mur(y) - 2 : quoi === 'granit' ? mur(SOCLE + 1) - 24 : mur(y) + 1,
      c = quoi === 'bois' ? melange(clair, sombre, hasard(Math.round(u * 3), 5) * 0.5) : clair;
    L.push([
      f,
      () => {
        /* ce qui la porte : une équerre jusqu'au mur */
        if (quoi !== 'granit' && quoi !== 'galerie' && i % 3 === 1 && f > -0.4)
          poly(ton(sombre, m, y + 8), [...pt(m, dedans, y + e), ...pt(m, bord - 3, y + e), ...pt(m, dedans, y + e + 22)]);
        if (quoi === 'galerie' && i % 2 === 0)
          poly(ton('#54303a', m, y + 8), [...pt(m, mur(y), y + e), ...pt(m, bord - 8, y + e), ...pt(m, mur(y + 30), y + e + 30)]);
        const dessus = y > V.y,
          h = dessus ? y : y + e;
        poly(ton(dessus ? c : sombre, m, y, dessus ? 1 : 0), [
          ...pt(u, dedans, h),
          ...pt(v, dedans, h),
          ...pt(v, bord, h),
          ...pt(u, bord, h),
        ]);
        panneau(ton(dessus ? melange(c, sombre, 0.45) : melange(c, sombre, 0.6), m, y), u, v, y + e, y, bord);
        /* le nez de la marche prend la lune */
        panneau(ton(c, m, y, 1), u, v, y + 1, y - 0.2, bord + 0.2);
        /* les bouts */
        if (i === 0 && face(u) > -0.2 && u > V.d)
          poly(ton(sombre, u, y), [...pt(u, dedans, y), ...pt(u, bord, y), ...pt(u, bord, y + e), ...pt(u, dedans, y + e)]);
        if (i === n - 1 && face(v) > -0.2 && v < V.d)
          poly(ton(sombre, v, y), [...pt(v, dedans, y), ...pt(v, bord, y), ...pt(v, bord, y + e), ...pt(v, dedans, y + e)]);
      },
    ]);
  }
}
/* une échelle de fer, scellée au mur */
function echelle([d, y0, y1], sens, L, vu) {
  if (!vu(y0, y1) || Math.sign(face(d) + 0.02) !== sens || Math.abs(d - V.d) > 190) return;
  L.push([
    face(d) + 0.01,
    () => {
      const l = 4.6 / rayon(d) / RAD,
        r = y => Math.max(mur(y) + 6, rayon(d) - 6);
      for (let y = y1 - 3; y > y0 - 14; y -= 6.5)
        trait(ton('#a8604a', d, y), ...pt(d - l, r(y), y), 0.6, ...pt(d + l, r(y), y), 0.6);
      for (const s of [-1, 1])
        for (let y = y1; y > y0 - 16; y -= 16)
          trait(
            ton('#c07a58', d, y),
            ...pt(d + s * l, r(y), y),
            0.85,
            ...pt(d + s * l, r(y - 16), Math.max(y0 - 16, y - 16)),
            0.85,
          );
    },
  ]);
}
/* une manche à air : de la toile rayée, au bout d'une hampe. Elle dit d'où vient le vent, et s'il pousse. */
function manche([d, y], sens, L, vu, e, t) {
  if (!vu(y - 80, y) || Math.sign(face(d) + 0.02) !== sens || Math.abs(d - V.d) > 190) return;
  L.push([
    face(d) + 0.02,
    () => {
      const r = rayon(d) + 6,
        h = y - 58,
        a = (d - AU_VENT) * RAD,
        v = 0.25 + 0.75 * e.vent,
        [wx, wy] = [v * Math.sin(a), -1.1 * e.vent * Math.max(0, Math.cos(a)) ** 4],
        P = [];
      trait(ton('#7a6a80', d, y), ...pt(d, r, y), 1, ...pt(d, r, h - 3), 0.7);
      /* chaque morceau de toile pend, ou suit l'air */
      let [x, z] = [0, h];
      for (let i = 0; i <= 5; i++) {
        P.push([...pt(d + x / r / RAD, r, z), 4.2 - i * 0.42]);
        const q = Math.hypot(wx, wy) * 1.25,
          b = Math.sin(t * (5 + 6 * e.vent) - i * 1.1) * (0.1 + 0.16 * e.vent) * (i + 1) * 0.5,
          [p, s] = [wx + 0.001, wy + Math.max(0.12, 0.95 - q) + b],
          n = Math.hypot(p, s);
        x += (p / n) * 5.6;
        z += (s / n) * 5.6;
      }
      for (let i = 0; i < 5; i++) {
        const [p, q, g] = P[i],
          [u, v1, k] = P[i + 1],
          n = Math.hypot(u - p, v1 - q) || 1,
          [X, Y] = [-(v1 - q) / n, (u - p) / n];
        poly(ton(i % 2 ? '#ffe2c2' : '#8f2b3c', d, h), [
          p + X * g,
          q + Y * g,
          p - X * g,
          q - Y * g,
          u - X * k,
          v1 - Y * k,
          u + X * k,
          v1 + Y * k,
        ]);
      }
    },
  ]);
}
/* la balustrade de la galerie */
function balustrade(sens, L, vu) {
  if (!vu(GALERIE - 40, GALERIE)) return;
  for (let i = 0; i < 36; i++) {
    const u = V.d - 180 + i * 10,
      v = u + 10,
      f = face(u + 5);
    if (Math.sign(f + 0.02) !== sens) continue;
    L.push([
      f + 0.03,
      () => {
        const c = ton('#7a5a80', u, GALERIE),
          r = BORD_GALERIE - 1;
        trait(c, ...pt(u, r, GALERIE), 0.8, ...pt(u, r, GALERIE - 22), 0.8);
        for (const h of [22, 11]) trait(c, ...pt(u, r, GALERIE - h), 0.8, ...pt(v, r, GALERIE - h), 0.8);
      },
    ]);
  }
}
function tournerAutour(sens, e, vu, t) {
  const L = [];
  for (const q of PAS) dalle(q, sens, L, vu);
  for (const q of BARREAUX) echelle(q, sens, L, vu);
  for (const q of MANCHES) manche(q, sens, L, vu, e, t);
  balustrade(sens, L, vu);
  L.sort((a, b) => a[0] - b[0]);
  for (const [, f] of L) f();
}

/* ── LA ROCHE ── ce qui dépasse encore de la mer, au pied */
const COURONNES = [
  [104, 150, 186],
  [122, 186, 232],
  [150, 232, 300],
  [190, 300, 380],
];
function roche(sens, e, vu) {
  if (!vu(90, 230)) return;
  const L = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 18; i++) {
      const u = i * 20 + 360 * Math.round((V.d - i * 20) / 360),
        v = u + 20,
        f = face(u + 10);
      if (Math.sign(f + 0.02) !== sens) continue;
      const R = (k, d, q) =>
          k === 0 && q === 1
            ? 148
            : COURONNES[k][q] + (hasard(Math.round(d / 20) % 18, k * 2 + q) - 0.5) * 24 * (k + q > 1 ? 1 : 0.3),
        y0 = COURONNES[j][0],
        y1 = COURONNES[Math.min(3, j + 1)][0] + (j === 3 ? 60 : 0);
      const A = [u, R(j, u, 1), y0],
        B = [v, R(j, v, 1), y0],
        C = [v, R(j, v, 2), y1],
        D = [u, R(j, u, 2), y1];
      L.push([
        f - j * 0.01 * sens,
        () => {
          poly(ton('#7a5a78', u, y0, j === 0 ? 1 : 0), [...pt(...A), ...pt(...B), ...pt(...D)]);
          poly(ton('#735474', v, y0, j === 0 ? 1 : 0), [...pt(...B), ...pt(...C), ...pt(...D)]);
        },
      ]);
    }
  L.sort((a, b) => a[0] - b[0]);
  for (const [, f] of L) f();
}

/* ── LE LARGE ── la même mer et le même ciel que le film, qui passent derrière la tour à mesure qu'on tourne */
function large(e, r, t) {
  dansLImage(r, () => {
    const q = r.vh / 200,
      hz = (V.y - r.cy) / q,
      f = V.recul / q,
      tourne = V.d * RAD,
      /* une direction du large : où elle est dans l'image. Nulle part, si elle est dans notre dos. */
      vers = az => {
        const a = (((az - V.d) % 360) + 540) % 360; // 180 : juste derrière la tour
        const b = ((a - 360 + 540) % 360) - 180;
        return Math.abs(b) < 75 ? T.W / 2 - f * Math.tan(b * RAD) : null;
      },
      oe = Oeil({ x: -tourne * 60, y: 0, z: 0, hz, zoom: f / FOYER }),
      lune = vers(LUNE);
    ciel(NUIT, hz, t);
    etoiles(hz, t, 1, tourne * f);
    if (lune != null) {
      lumiere(() => halo('#9fc6dc', lune, hz - 62, 52, 0.42, 7));
      rond('#e6eef0', lune, hz - 62, 13);
      for (const [u, v, k] of [
        [-4, -3, 2.8],
        [3.6, 3.4, 2],
        [2.2, -5.4, 1.4],
      ])
        rond('#c3d2da', lune + u, hz - 62 + v, k, k * 0.9, 0.8);
    }
    /* des nuages bas, pressés par le vent */
    for (let i = 0; i < 12; i++) {
      const x = vers(hasard(i, 11) * 360 + t * (0.5 + hasard(i, 12)));
      if (x == null) continue;
      const y = hz - 12 - hasard(i, 13) * 80,
        l = 60 + hasard(i, 14) * 110,
        h = 2.4 + hasard(i, 15) * 5;
      poly(
        melange(NUIT.ciel[1], NUIT.ciel[4], hasard(i, 16) * 0.8),
        [
          x - l,
          y + h * 0.4,
          x - l * 0.5,
          y - h,
          x + l * 0.1,
          y - h * 0.4,
          x + l * 0.45,
          y - h * 1.2,
          x + l,
          y + h * 0.3,
          x + l * 0.2,
          y + h,
          x - l * 0.5,
          y + h * 0.7,
        ],
        0.8,
      );
    }
    mer(oe, NUIT, t, {
      niveau: -(e.mer - V.y) / K,
      rangs: 34,
      pres: 11,
      force: 1.5,
      chemins: lune == null ? [] : [[lune, 1, '#dfeef2', 16]],
    });
  });
}
/* l'écume, là où la mer touche la tour ou la roche */
function ecume(e, vu, t) {
  if (!vu(e.mer - 20, e.mer + 60)) return;
  const r0 = e.mer > PARVIS.y ? 190 + (e.mer - 104) * 1.6 : mur(e.mer);
  for (let i = -12; i < 12; i++) {
    const u = V.d + i * 10,
      w = d => 5 * Math.sin(t * 1.6 + d * 0.12) + 3 * Math.sin(t * 2.3 - d * 0.21),
      j = Math.round(u / 10);
    if (face(u + 5) < -0.1) continue;
    const [a, b] = [w(u), w(u + 10)];
    poly(
      hasard(j, 2) < 0.5 ? '#bcd6de' : '#7fa6ba',
      [
        ...pt(u, r0 - 3, e.mer - 3 + a * 0.6),
        ...pt(u + 10, r0 - 3, e.mer - 3 + b * 0.6),
        ...pt(u + 10, r0 + 14 + b, e.mer),
        ...pt(u, r0 + 14 + a, e.mer),
      ],
      0.55,
    );
  }
}

/* ── CE QUE LE MOTEUR DEMANDE ── derrière elle, autour d'elle, devant elle */
const pour = (g, f) => {
  const avant = [T.g, T.nuit];
  T.g = g;
  T.nuit = 0;
  f();
  [T.g, T.nuit] = avant;
};
export function derriere(g, e, r, m) {
  pour(g, () => {
    vue(m.lampe);
    const vu = visible(r, e);
    large(e, r, m.t);
    tournerAutour(-1, e, vu, m.t);
    roche(-1, e, vu);
    tour(e, vu, m.t, m.lampe);
    roche(1, e, vu);
    ecume(e, vu, m.t);
  });
}
export function pas(g, e, r, m) {
  pour(g, () => tournerAutour(1, e, visible(r, e), m.t));
}
/* devant : la lumière de la lanterne, la pluie que le vent couche, l'air qui monte le long du mur */
export function devant(g, e, r, m) {
  pour(g, () => {
    const l = m.lampe,
      t = m.t,
      [vx, vy] = m.ventEn(V.x),
      expose = borne(0.25 - Math.cos((V.d - AU_VENT) * RAD) * -0.75, 0.12, 1);
    if (l.lum > 0.02) lumiere(() => halo('#ffb454', l.x, l.y, 44, 0.24 * l.lum, 5));
    ascendance(e, t);
    const n = Math.round(80 * expose),
      px = vx * 1.1,
      py = 17 + vy * 1.6,
      lg = Math.hypot(px, py);
    for (let i = 0; i < n; i++) {
      const v = 1.4 + hasard(i, 21) * 1.2,
        x = r.cx + ((((hasard(i, 22) * r.vw + t * px * 14 * v) % r.vw) + r.vw) % r.vw),
        y = r.cy + ((((hasard(i, 23) * r.vh + t * py * 14 * v) % r.vh) + r.vh) % r.vh),
        q = r.vh / PRES.vh, // de loin, la pluie est celle qui passe devant nous
        s = ((4 + 7 * hasard(i, 24)) * q) / lg;
      trait('#a9c4d8', x, y, 0.16 * q, x + px * s, y + py * s, 0.28 * q, 0.2 + 0.25 * hasard(i, 25));
    }
  });
}
/* l'air qui monte le long du mur, là où il fait face au vent : des filets clairs. Quand ils sont là, on peut sauter dedans. */
function ascendance(e, t) {
  if (e.vent < 0.05) return;
  for (let i = 0; i < 34; i++) {
    const d = AU_VENT + 360 * Math.round((V.d - AU_VENT) / 360) + (hasard(i, 41) - 0.5) * 84,
      k = Math.max(0, Math.cos((d - AU_VENT) * RAD)) ** 4 * e.vent * Math.min(1, Math.max(0, face(d) * 2));
    if (k < 0.05) continue;
    const long = 16 + 26 * hasard(i, 42),
      haut = 230,
      y = V.y + haut / 2 - ((hasard(i, 43) * haut + t * (120 + 70 * hasard(i, 44))) % haut),
      r = rayon(d) + 4 * hasard(i, 45),
      a = pt(d, r, y),
      b = pt(d + 1.2 * Math.sin(t * 2 + i), r, y - long);
    /* il naît et s'éteint sans à-coup */
    const bord = borne((haut / 2 - Math.abs(y - V.y)) / 30, 0, 1);
    trait('#dfeaf2', ...a, 0.15, ...b, 0.5, 0.42 * k * bord);
  }
}
/* une corde, posée autour de la tour comme le reste */
export function corde(g, c) {
  pour(g, () => {
    let a = null;
    for (let i = 0; i < c.x.length; i++) {
      const d = cap(c.x[i]);
      if (Math.abs(d - V.d) > 100) return;
      const b = pt(d, rayon(d), c.y[i]);
      if (a) trait(ton('#c9a76c', d, c.y[i]), ...a, 1, ...b, 1);
      a = b;
    }
  });
}
/* une planche usée : à sa place, elle tremble dès qu'on y pose le pied ; rompue, elle tombe en tournant */
export const planche =
  ([a, b, y]) =>
  (g, o) =>
    pour(g, () => {
      if (Math.abs(a - V.d) > 100) return;
      const d = o.fixe ? (a + b) / 2 : cap(o.x),
        r = rayon(d),
        bouge = o.fixe && o.use > 0 ? Math.sin(o.use * 70) * 0.7 : 0,
        P = (u, v, q) => {
          if (o.fixe) return pt(entre(a, b, (u + 1) / 2), q, y + (v + 1) * 2 + bouge * u);
          const [c, s] = [Math.cos(o.a), Math.sin(o.a)];
          return pt(d + ((u * c * o.w) / 2 - v * s * 2) / r / RAD, q, o.y + (u * s * o.w) / 2 + v * c * 2);
        },
        [r0, r1] = [r - 10, r + 9];
      poly(ton('#9a6a44', d, o.y, 1), [...P(-1, -1, r0), ...P(1, -1, r0), ...P(1, -1, r1), ...P(-1, -1, r1)]);
      poly(ton('#6d4632', d, o.y), [...P(-1, -1, r1), ...P(1, -1, r1), ...P(1, 1, r1), ...P(-1, 1, r1)]);
      /* une fente : on voit qu'elle est usée */
      poly('#1a0c28', [...P(-0.2, -1, r1), ...P(0.05, -1, r1), ...P(-0.1, 0.8, r1)], 0.7);
    });
/* de quelle lumière elle est éclairée : la lune, selon le côté du phare ; et sa lanterne */
const tons = new Map();
export function teinte(m) {
  return (x, y) => {
    const l = m.lampe,
      jour = Math.round(16 * clarte(cap(x))) / 8, // 0 à l'ombre, 0.5 sous la lune
      k = Math.round(6 * l.lum * borne(1.15 - Math.hypot(l.x - x, l.y - y) / 95, 0, 1)) / 6,
      cle = jour * 100 + k;
    let f = tons.get(cle);
    if (!f) {
      const L = [0.44, 0.48, 0.72].map((v, i) => entre(entre(v, [0.86, 0.9, 1][i], jour * 0.7), [1, 0.95, 0.88][i], k)),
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
