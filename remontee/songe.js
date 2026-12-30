/* ═════════════ LE SONGE ═════════════
   Quand le jardin est éveillé, il se souvient de la mer. Elle revient, faite de lumière : elle monte du sable, soulève Doriane, et la porte jusqu'en haut de la côte. Rien ne s'y éteint. Dès qu'elle a pris pied sur la roche, la mer s'en va.
   Tout est en pixels de la carte. Des bandes, comme le ciel ; quelques bêtes ; une baleine. */
import { T, TAU, borne, doux, entre, halo, hasard, lumiere, melange, poly, rond } from '../film/dessin.js';
import { TERRASSES } from '../monde/plan.js';
import { falaiseA } from './choses.js';

const HAUT = TERRASSES.a - 42, // jusqu'où elle monte : au-dessus de la première terrasse
  BAS = 2330,
  BORD = falaiseA(TERRASSES.a + 6);
export function Songe({ m, P }) {
  let t = 0, // depuis qu'il a commencé ; 0 : pas de songe
    parti = 0, // depuis qu'elle a passé le bord de la falaise
    vue = 0, // l'heure où la baleine arrive
    y = BAS,
    v = 0;
  return {
    get t() {
      return t;
    },
    get parti() {
      return parti;
    },
    get y() {
      return y;
    },
    get baleine() {
      return vue;
    },
    /* ce qu'on en voit, de 0 à 1 */
    get k() {
      return t && doux(t, 0.6, 4) * (1 - doux(parti, 3.5, 7));
    },
    commencer() {
      if (t) return;
      [t, parti, y, v, vue] = [1e-3, 0, BAS, 0, 0];
      m.sons.push('souvenir');
    },
    pas(dt) {
      if (!t) return;
      t += dt;
      if (!parti) {
        v = Math.min(300, v + 46 * dt);
        y = Math.max(HAUT, y - v * dt);
        if (!vue && P.y < 1960) vue = t;
        if (y === HAUT && P.x > BORD + 14 && P.y < TERRASSES.a + 8) {
          parti = dt;
          v = 0;
        }
        /* elle porte vers le haut, le long de la falaise ; près de la surface, elle ne porte plus que vers la terrasse */
        const vers = P.y < TERRASSES.a + 30 ? BORD + 46 : falaiseA(P.y) - 90;
        m.songe = { y, courant: [borne((vers - P.x) * 0.6, -36, 36), -22] };
        return;
      }
      /* la mer s'en va comme elle était venue : elle la dépose, puis elle tombe */
      parti += dt;
      v += (parti < 1.6 ? 26 : 130) * dt;
      y += v * dt;
      m.songe = { y, courant: [0, 0] };
      if (parti > 7.5) {
        t = parti = 0;
        m.songe = null;
      }
    },
  };
}

/* ── LA MER ── */
/* de la surface au fond : à quelle profondeur commence chaque bande, et sa couleur */
const BANDES = [
  [0, '#5fb4c0'],
  [46, '#4298b0'],
  [150, '#327ea2'],
  [330, '#286694'],
  [570, '#235284'],
  [850, '#214174'],
  [1150, '#203466'],
  [1420, '#1e2a58'],
];
const large = (r, m = 30) => [r.cx - m, r.cx + r.vw + m, r.cy - m, r.cy + r.vh + m];
/* une ligne d'eau : la surface (i = 0), ou la frontière de deux bandes */
const ligne = (y, i, t, x0, x1) =>
  Array.from({ length: 23 }, (_, j) => {
    const x = entre(x0, x1, j / 22),
      a = i ? 7 + i * 2.5 : 3;
    return [
      x,
      y + a * Math.sin(x * (0.017 - i * 0.0011) + t * (0.7 - i * 0.05) + i * 2) + a * 0.5 * Math.sin(x * 0.041 - t * 0.5 + i),
    ];
  });
const crete = (P, a) =>
  poly('#d8f6ea', [...P.map(([x, y]) => [x, y - 1.2]), ...P.toReversed().map(([x, y]) => [x, y + 1])].flat(), a);
export function mer(r, s, t) {
  const { k, y } = s;
  if (k < 0.01) return;
  const [x0, x1, y0, y1] = large(r);
  BANDES.forEach(([d, c], i) => {
    if (y + d > y1 + 30 || y + (BANDES[i + 1]?.[0] ?? 9e3) < y0 - 30) return;
    const bas = Math.max(y1, y + d);
    poly(c, [...ligne(y + d, i, t, x0, x1).flat(), x1, bas, x0, bas], k);
  });
  /* la lune, à travers toute cette eau : de longs rais, qui bougent à peine */
  for (let i = Math.floor(x0 / 150) - 3; i < x1 / 150 + 1; i++) {
    const h = hasard(i, 5),
      x = i * 150 + 60 * h + 14 * Math.sin(t * 0.23 + i),
      l = 16 + 34 * hasard(i, 6),
      L = 620 + 500 * hasard(i, 7),
      haut = y + 4;
    for (let j = 0; j < 4; j++) {
      const [a, b] = [j / 4, (j + 1) / 4],
        ou = u => x + u * L * 0.34,
        w = u => l * (1 + u * 1.5);
      if (haut + b * L < y0 || haut + a * L > y1) continue;
      poly(
        '#bfeee4',
        [ou(a) - w(a), haut + a * L, ou(a) + w(a), haut + a * L, ou(b) + w(b), haut + b * L, ou(b) - w(b), haut + b * L],
        k * 0.085 * (1 - a) * (0.7 + 0.3 * Math.sin(t * 0.6 + i * 2)),
      );
    }
  }
  if (y > y0 - 10 && y < y1) crete(ligne(y, 0, t, x0, x1), 0.8 * k);
}

/* ── LES BÊTES ── */
/* un banc de poissons : il va, il tourne, il vient voir la lumière. Chacun suit le banc, à sa façon. */
const BANCS = [
  { x: 5290, y: 1960, n: 26, c: '#f2c078', q: '#d98f5c', p: 0.5, R: 190 },
  { x: 5450, y: 1650, n: 34, c: '#a9dcd4', q: '#6fb0b8', p: 2.2, R: 230 },
  { x: 5590, y: 1290, n: 26, c: '#f0a08c', q: '#c96a78', p: 4.1, R: 180 },
  { x: 5690, y: 950, n: 30, c: '#d8e8c0', q: '#93b89a', p: 5.6, R: 200 },
];
function poissons(r, s, t, l) {
  const [x0, x1, y0, y1] = large(r, 60);
  for (const [b, B] of BANCS.entries()) {
    if (B.y < y0 - 260 || B.y > y1 + 260 || B.y < s.y + 60) continue;
    const ou = q => {
        const a = q * 0.42 + B.p;
        return [B.x + B.R * Math.cos(a) + 60 * Math.sin(a * 2.3), B.y + 70 * Math.sin(a * 1.7) + 26 * Math.sin(a * 3.1)];
      },
      /* la lanterne les attire un peu */
      [cx, cy] = ou(t),
      d = Math.hypot(l.x - cx, l.y - cy),
      a = l.lum * 0.38 * borne(1 - d / 330, 0, 1);
    for (let i = 0; i < B.n; i++) {
      const w = t - 0.05 - 1.1 * hasard(i, b + 3) + 0.25 * Math.sin(t * 0.9 + i),
        [u, v] = ou(w),
        [u1, v1] = ou(w + 0.06),
        e = 16 + 40 * hasard(i, b + 7),
        o = hasard(i, b + 11) * TAU,
        x = entre(u + Math.cos(o + t * 0.5) * e, l.x + Math.cos(o + t * 0.8) * (34 + e * 0.6), a),
        y = entre(v + Math.sin(o + t * 0.6) * e * 0.62, l.y + Math.sin(o + t * 0.8) * (24 + e * 0.4), a);
      if (x < x0 || x > x1 || y < y0 || y > y1 || y < s.y + 10) continue;
      const cap = Math.atan2(v1 - v, u1 - u) + 0.2 * Math.sin(t * 3 + i),
        L = 5 + 3.4 * hasard(i, b + 17),
        bat = 0.5 * Math.sin(t * 11 + i * 2),
        [c, z] = [Math.cos(cap), Math.sin(cap)],
        en = (p, q) => [x + c * p * L - z * q * L, y + z * p * L + c * q * L];
      poly(
        B.q,
        [...en(-0.6, 0), ...en(-1.15, -0.34 + bat * 0.3), ...en(-1.0, bat * 0.2), ...en(-1.15, 0.34 + bat * 0.3)],
        0.95 * s.k,
      );
      poly(
        B.c,
        [...en(0.95, 0), ...en(0.42, -0.3), ...en(-0.2, -0.27), ...en(-0.75, 0), ...en(-0.2, 0.27), ...en(0.42, 0.3)],
        0.95 * s.k,
      );
      poly(melange(B.c, '#ffffff', 0.35), [...en(0.8, 0.03), ...en(0.4, 0.26), ...en(-0.2, 0.22), ...en(-0.6, 0.04)], 0.7 * s.k);
    }
  }
}
/* des méduses : des lampes molles, qui montent par à-coups et redescendent */
const MEDUSES = [
  [5210, 1800, 17],
  [5500, 1850, 12],
  [5350, 1490, 21],
  [5650, 1430, 13],
  [5490, 1120, 16],
  [5745, 1060, 11],
  [5630, 850, 14],
];
function meduses(r, s, t) {
  const [x0, x1, y0, y1] = large(r, 70);
  MEDUSES.forEach(([X, Y, R], i) => {
    const p = t * (0.55 + 0.1 * hasard(i, 3)) + i * 1.7,
      f = 0.5 + 0.5 * Math.sin(p * 2), // elle se ferme, elle s'ouvre
      x = X + 26 * Math.sin(p * 0.31),
      y = Y + 34 * Math.sin(p * 0.43) - 7 * Math.sin(p * 2 - 1);
    if (x < x0 || x > x1 || y < y0 || y > y1 || y < s.y + R) return;
    const w = R * entre(1.08, 0.8, f),
      h = R * entre(0.8, 1.06, f);
    lumiere(() => halo('#b9a4ff', x, y, R * 3.6, 0.34 * s.k, 5));
    for (let j = 0; j < 7; j++) {
      const u = (j / 6 - 0.5) * 1.6,
        L = R * (2.4 + 1.6 * hasard(i, j + 20));
      let [a, b] = [x + u * w, y];
      for (let q = 1; q <= 7; q++) {
        const c = x + u * w * (1 - q * 0.05) + Math.sin(p * 2 - q * 0.75 + j) * 0.12 * R * q ** 0.8,
          d = y + (L * q) / 7;
        poly(j % 2 ? '#a898ec' : '#d6ccff', [a - 0.7, b, a + 0.7, b, c + 0.5, d, c - 0.5, d], (0.8 - q * 0.09) * s.k);
        [a, b] = [c, d];
      }
    }
    const dome = (e, k0 = 0) => {
      const P = [];
      for (let q = 0; q <= 14; q++) {
        const c = Math.PI * (1 - q / 14);
        P.push(x + Math.cos(c) * w * e, y + k0 - Math.sin(c) ** 0.9 * h * e);
      }
      for (let q = 0; q <= 8; q++) P.push(x + w * e * (1 - q / 4), y + k0 + (q % 2 ? 0.14 : 0.02) * R * e);
      return P;
    };
    poly('#8f7fd8', dome(1), 0.86 * s.k);
    poly('#c4b6ff', dome(0.68, -h * 0.16), 0.7 * s.k);
    poly('#fbf4ff', dome(0.3, -h * 0.34), 0.55 * s.k);
  });
}
/* la baleine : elle passe derrière, une seule fois, et monte un moment avec elle */
const DOS = [
  [0.5, -0.005],
  [0.47, -0.05],
  [0.38, -0.092],
  [0.24, -0.118],
  [0.06, -0.122],
  [-0.1, -0.106],
  [-0.19, -0.094],
  [-0.235, -0.124],
  [-0.25, -0.078],
  [-0.36, -0.046],
  [-0.47, -0.016],
];
const VENTRE = [
  [-0.47, 0.016],
  [-0.34, 0.05],
  [-0.16, 0.098],
  [0.04, 0.128],
  [0.22, 0.132],
  [0.36, 0.1],
  [0.46, 0.048],
];
const BOUCHE = [
  [-0.18, 0.092],
  [-0.12, 0.07],
  [0.08, 0.066],
  [0.26, 0.05],
  [0.4, 0.028],
  [0.49, 0.012],
];
/* la hauteur d'une ligne brisée, à cet endroit */
const aHauteur = (L, x) => {
  const i = Math.max(0, Math.min(L.length - 2, L.findIndex((p, k) => k && p[0] >= x) - 1)),
    [a, b] = [L[i], L[i + 1]];
  return entre(a[1], b[1], borne((x - a[0]) / (b[0] - a[0]), 0, 1));
};
/* d'où elle vient, où elle va : du large jusque derrière la falaise, sans jamais crever la surface */
export function baleine(r, s, t, P) {
  if (s.k < 0.05 || !s.baleine) return;
  const q = (s.t - s.baleine) / 21;
  if (q > 1) return;
  const L = 430,
    X = entre(4830, 6420, q),
    Y = Math.max(s.y + 190, entre(1860, 700, q)) + 12 * Math.sin(t * 0.5),
    penche = -0.2,
    [c, z] = [Math.cos(penche), Math.sin(penche)],
    /* toute sa queue ondule ; sa tête, à peine */
    onde = x => 0.05 * Math.sin(t * 1.15 - x * 4) * borne((0.42 - x) / 0.8, 0.05, 1.2) ** 1.5,
    en = ([x, y]) => {
      const v = y + onde(x);
      return [X + (x * c - v * z) * L, Y + (x * z + v * c) * L];
    },
    a = s.k,
    [fonce, clair, ventre] = ['#3b659c', '#5480b2', '#93c0d2'];
  /* la nageoire de l'autre côté, la queue */
  const bat = 0.05 * Math.sin(t * 0.8);
  poly(
    '#223f6c',
    [
      [0.2, 0.08],
      [0.13, 0.1],
      [0.0, 0.2 + bat],
      [-0.03, 0.235 + bat],
      [0.05, 0.2 + bat],
      [0.17, 0.13],
    ]
      .map(en)
      .flat(),
    a,
  );
  poly(
    fonce,
    [
      [-0.45, -0.018],
      [-0.52, -0.05],
      [-0.6, -0.085],
      [-0.57, -0.02],
      [-0.545, 0],
      [-0.575, 0.012],
      [-0.61, 0.05],
      [-0.52, 0.03],
      [-0.45, 0.018],
    ]
      .map(en)
      .flat(),
    a,
  );
  poly(fonce, [...DOS, ...VENTRE].map(en).flat(), a);
  poly(
    clair,
    [...DOS.slice(0, 7), [-0.2, -0.06], [0.0, -0.055], [0.2, -0.05], [0.38, -0.03], [0.48, 0.0]].map(en).flat(),
    0.75 * a,
  );
  /* le ventre pâle et ses sillons */
  const X0 = -0.16,
    X1 = 0.47,
    rang = (k, dy = 0) =>
      Array.from({ length: 15 }, (_, i) => {
        const x = entre(X0, X1, i / 14);
        return en([x, entre(aHauteur(BOUCHE, x), aHauteur(VENTRE, x), k) + dy]);
      });
  poly(ventre, [...rang(0), ...rang(1).reverse()].flat(), a);
  for (let i = 1; i < 6; i++) poly('#4f7da4', [...rang(i / 6), ...rang(i / 6, 0.0035).reverse()].flat(), 0.7 * a);
  /* l'œil, petit et doux */
  const [ox, oy] = en([0.345, 0.012]);
  rond('#1b2f54', ox, oy, 3.6, 3, a, 10);
  rond('#dff0f4', ox + 0.9, oy - 0.9, 1, 1, a, 6);
  /* et la nageoire de ce côté-ci, longue comme un bateau */
  poly(
    '#24426f',
    [
      [0.23, 0.085],
      [0.12, 0.095],
      [-0.02, 0.215 - bat],
      [-0.075, 0.27 - bat],
      [-0.035, 0.265 - bat],
      [0.07, 0.205 - bat],
      [0.19, 0.14],
    ]
      .map(en)
      .flat(),
    a,
  );
}
export function betes(r, s, t, l) {
  if (s.k < 0.01) return;
  meduses(r, s, t);
  poissons(r, s, t, l);
}
/* ── DEVANT TOUT ── un voile de cette mer, et ce qui flotte dedans */
export function voile(r, s, t) {
  const { k, y } = s;
  if (k < 0.01) return;
  const [x0, x1, y0, y1] = large(r, 0),
    S = ligne(Math.max(y, y0 - 10), 0, t, x0, x1);
  if (y > y1 + 5) return;
  poly('#2f7fa0', [...S.flat(), x1, y1, x0, y1], 0.2 * k);
  if (y > y0 - 10) crete(S, 0.3 * k);
  const G = 46;
  for (let i = Math.floor(x0 / G); i <= x1 / G; i++)
    for (let j = Math.floor(y0 / G) - 1; j <= y1 / G + 1; j++) {
      const h = hasard(i, j + 700);
      if (h < 0.35) continue;
      const x = (i + hasard(i, j + 100)) * G + 5 * Math.sin(t * 0.7 + i),
        v = (j + ((hasard(i, j + 200) - t * 0.09 * (0.5 + h)) % 1)) * G,
        q = Math.max(0, Math.sin(t * (0.8 + h) + i * 3 + j));
      if (v > y + 4) rond(h > 0.8 ? '#ffe6b0' : '#d2f4ea', x, v, 0.5 + 0.7 * h, 0.5 + 0.7 * h, (0.2 + 0.6 * q) * k, 6);
    }
}
