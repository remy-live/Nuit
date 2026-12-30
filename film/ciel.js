/* ═════════════ LE CIEL ET LA MER ═════════════ vus à hauteur d'œil, en perspective. */
import { T, TAU, borne, eclat, hasard, melange, poly, rect } from './dessin.js';

/* les heures : du haut du ciel à l'horizon, puis l'eau loin et l'eau près, et la couleur des éclats */
export const HEURES = {
  soir: {
    ciel: ['#1d1036', '#2e1746', '#4a2156', '#743060', '#a43c5c', '#d9574c', '#f58a52', '#ffbb70'],
    loin: '#a8475a',
    pres: '#231138',
    eclat: '#ffc584',
    relief: '#6a3a55',
    rive: '#e0a088',
    creux: '#2c1434',
  },
  brune: {
    ciel: ['#0d0b26', '#171035', '#281748', '#432056', '#672a5c', '#97405e', '#c26058', '#e58b62'],
    loin: '#6d3357',
    pres: '#140c2a',
    eclat: '#f0a878',
    relief: '#6b4560',
    rive: '#d49a92',
    creux: '#2a1838',
  },
  nuit: {
    ciel: ['#050818', '#081024', '#0d1a35', '#142746', '#1f3858', '#2f4d6c', '#436480', '#5c7e94'],
    loin: '#33536c',
    pres: '#060c1c',
    eclat: '#cfe6ea',
    relief: '#6a5670',
    rive: '#cbb8c4',
    creux: '#2b2142',
  },
};
export const heure = (a, b, k) => {
  const p = HEURES[a],
    q = HEURES[b],
    r = {};
  for (const n in p) r[n] = Array.isArray(p[n]) ? p[n].map((c, i) => melange(c, q[n][i], k)) : melange(p[n], q[n], k);
  return r;
};

/* le ciel : des nappes de couleur, à peine penchées, qui glissent très lentement. hz : la ligne d'horizon */
export function ciel(h, hz, t, o = {}) {
  const { W } = T,
    n = h.ciel.length,
    H = o.haut || 190;
  rect(h.ciel[0], -20, hz - H - 200, W + 40, 460);
  const nappe = i => hz - H * Math.pow(1 - i / n, 1.55);
  for (let i = 1; i < n; i++) {
    const y = nappe(i),
      /* jusqu'à la nappe suivante, et un peu dessous : elle penche */
      pied = i < n - 1 ? Math.min(hz + 6, nappe(i + 1) + 12) : hz + 6,
      p = [];
    for (let k = 0; k <= 8; k++) {
      const x = -10 + (k / 8) * (W + 20);
      p.push(
        x,
        y + (Math.sin(k * 1.9 + i * 2.3 + t * 0.022 * (i % 2 ? 1 : -1)) * 5 + Math.sin(k * 0.8 + i) * 4) * (1 - i / n + 0.12),
      );
    }
    poly(h.ciel[i], [...p, W + 10, pied, -10, pied]);
  }
}
export function etoiles(hz, t, a, dx = 0, dy = 0) {
  if (a <= 0) return;
  const { W } = T;
  for (let i = 0; i < 150; i++) {
    const x = ((((hasard(i, 1) * 460 + dx) % 460) + 460) % 460) - 20,
      y = hz - 14 - Math.pow(hasard(i, 2), 0.8) * 230 + dy,
      s = 0.22 + hasard(i, 3) ** 4 * 0.75,
      v = 0.55 + 0.45 * Math.sin(t * (0.6 + hasard(i, 4) * 1.7) + i);
    if (x > W + 10) continue;
    poly('#fff2dc', [x - s, y, x, y - s, x + s, y, x, y + s], a * v * borne((hz - 12 - y) / 40, 0, 1));
  }
}
/* des nuages longs, taillés en amande */
export function nuages(h, hz, t, a = 1) {
  const { W } = T;
  for (let i = 0; i < 7; i++) {
    const x = ((((hasard(i, 9) * 520 + t * (0.5 + hasard(i, 8) * 0.7)) % 520) + 520) % 520) - 90,
      y = hz - 24 - hasard(i, 7) * 96,
      l = 26 + hasard(i, 6) * 46,
      e = 1.4 + hasard(i, 5) * 2.4;
    if (x - l > W) continue;
    poly(
      melange(h.ciel[2], h.ciel[4], hasard(i, 4) * 0.8),
      [
        x - l,
        y + e * 0.4,
        x - l * 0.45,
        y - e,
        x + l * 0.1,
        y - e * 0.5,
        x + l * 0.4,
        y - e * 1.3,
        x + l,
        y + e * 0.3,
        x + l * 0.2,
        y + e,
        x - l * 0.5,
        y + e * 0.8,
      ],
      a * 0.75,
    );
  }
}

/* ── la perspective ── o : où l'on est (x, y au-dessus de zéro, z) et hz, la hauteur de l'horizon dans l'image */
export const FOYER = 170;
export const Oeil = o => {
  const f = FOYER * (o.zoom || 1);
  return {
    ...o,
    f,
    X: (x, z) => T.W / 2 + (f * (x - o.x)) / (z - o.z),
    Y: (y, z) => o.hz + (f * (o.y - y)) / (z - o.z),
    S: z => f / (z - o.z),
  };
};

/* la houle : quatre trains de vagues. Loin, là où deux rangs voisins sauteraient une crête, elle s'aplatit. */
export const TRAINS = [
  [46, 0.9, 0.35, 0.62],
  [27, 0.45, -0.5, 0.9],
  [15, 0.24, 0.9, 1.3],
  [8, 0.11, -1.2, 1.9],
];
export const houle = (x, z, t, pas) => {
  let h = 0;
  for (const [l, a, d, v] of TRAINS) {
    const k = TAU / l,
      f = borne(1.6 - (pas * 2.6) / l, 0, 1);
    if (f > 0) h += a * f * Math.sin(k * (z * Math.cos(d) + x * Math.sin(d)) + v * t + l);
  }
  return h;
};
/* les éclats : à des places fixes sur l'eau, ils s'allument quand la vague les tourne vers la lumière. j : le numéro du rang ; d : sa distance ; w(x, z) : le niveau de l'eau ; o.relief, o.chemins : comme pour mer */
export function scintiller(oe, h, t, j, d, w, o = {}) {
  if (d <= 7 || d >= 900) return;
  const { W } = T,
    z = oe.z + d,
    s = oe.S(z);
  const M = 15;
  for (let i = 0; i < M; i++) {
    const u = hasard(i, j * 7 + 3),
      X = u * (W + 40) - 20,
      x = oe.x + (X - W / 2) / s,
      y = w(x, z);
    if (o.relief && o.relief(x, z) > y) continue;
    const v = Math.sin(t * (0.7 + hasard(i, j) * 0.8) + hasard(j, i) * TAU);
    let a = Math.max(0, v - 0.25) * 0.55;
    let c1 = h.eclat,
      k1 = 0;
    for (const [cx, ck, cc, large] of o.chemins || []) {
      const e = Math.abs(X - cx) / ((large || 6) + (d < 200 ? (200 - d) * 0.03 * (large || 6) : 0)),
        v1 = ck * Math.exp(-e * e);
      if (v1 > k1) {
        k1 = v1;
        c1 = cc || h.eclat;
      }
    }
    a *= 0.16 + k1 * 2.2;
    const l = borne(s * 1.5, 0.7, 9) * (0.6 + hasard(i, j + 50) * 0.9);
    eclat(c1, X, oe.Y(y, z) + 0.2 + s * 0.05, l, borne(l * 0.09, 0.12, 0.6), a);
  }
}
/* la mer, et ce qu'elle cache. o :
   niveau  : à quelle hauteur est l'eau      · force : la houle, de 0 à 1      · lisse : pas de crêtes, on ne voit d'elle que ce qui brille
   relief  : (x, z) → la hauteur du fond ; rien : la mer couvre tout
   choses  : [{ z, dessin }] ce qui est posé dessus, dessiné à son rang
   chemins : [[x, k, couleur]…] des chemins de lumière vers ces points de l'horizon */
export function mer(oe, h, t, o = {}) {
  const { W } = T,
    N = o.rangs || 52,
    pres = o.pres || 3.4,
    loin = o.loin || 2600,
    n = 44,
    niveau = o.niveau || 0,
    force = o.force ?? 1;
  const choses = [...(o.choses || [])].sort((a, b) => b.z - a.z);
  let q = 0;
  const poserJusqua = z => {
    while (q < choses.length && choses[q].z - oe.z >= z) choses[q++].dessin(oe);
  };
  for (let j = N; j >= 0; j--) {
    const d = pres * Math.pow(loin / pres, j / N),
      z = oe.z + d,
      pas = d * (Math.pow(loin / pres, 1 / N) - 1),
      s = oe.S(z),
      k = Math.pow(1 - j / N, 0.8);
    poserJusqua(d);
    const eau = [],
      fond = [];
    let terre = null;
    const c = melange(h.loin, h.pres, k);
    for (let i = 0; i <= n; i++) {
      const X = -6 + (i / n) * (W + 12),
        x = oe.x + (X - W / 2) / s,
        w = niveau + houle(x, z, t, pas) * force,
        y = oe.Y(w, z);
      eau.push(X, y);
      if (o.relief) {
        const r = o.relief(x, z),
          Yr = oe.Y(r, z);
        if (r > w) {
          if (!terre) fond.push((terre = [X - (W + 12) / n / 2, y]));
          terre.push(X, Math.min(Yr, y));
        } else if (terre) {
          terre.push(X - (W + 12) / n / 2, y);
          terre = null;
        }
      }
    }
    const bas = 260;
    poly(c, [...eau, W + 6, bas, -6, bas]);
    /* un rang sur deux porte la lueur du ciel sur le dos de la vague */
    if (j % 2 && j < N - 3 && !o.lisse) {
      const l = [];
      for (let i = 0; i <= n; i++) l.push(eau[i * 2], eau[i * 2 + 1] + Math.max(0.12, s * 0.13));
      const r = [];
      for (let i = n; i >= 0; i--) r.push(l[i * 2], l[i * 2 + 1]);
      poly(melange(c, h.ciel[5], 0.4), [...eau, ...r], 0.5);
    }
    /* le fond découvert : chaque pli a son côté clair, tourné vers la lune, et son côté d'ombre */
    for (const p of fond) {
      const x0 = p[0],
        x1 = p[p.length - 2],
        cf = melange(melange(h.ciel[6], h.relief, borne(0.45 + k * 0.8, 0, 1)), h.creux, 0.06 + 0.4 * k * k),
        e = Math.max(0.3, s * 0.35 + pas * s * 0.008);
      poly(cf, [...p, x1, bas, x0, bas]);
      for (let i = 2; i + 3 < p.length; i += 2) {
        const pente = (p[i + 3] - p[i + 1]) / Math.max(0.5, p[i + 2] - p[i]),
          l = borne(-pente * 2.2, -1, 1);
        poly(
          l > 0 ? h.rive : h.creux,
          [p[i], p[i + 1], p[i + 2] + 0.3, p[i + 3], p[i + 2] + 0.3, p[i + 3] + e * 3, p[i], p[i + 1] + e * 3],
          Math.abs(l) * (l > 0 ? 0.26 : 0.3),
        );
      }
      /* la frange où la mer se retire brille */
      if (x0 > 0) eclat(h.rive, x0, p[1], Math.max(1.4, s * 2.4), 0.35, 0.5);
      if (x1 < W) eclat(h.rive, x1, p[p.length - 1], Math.max(1.4, s * 2.4), 0.35, 0.5);
    }
    /* sur le fond nu : des pierres, et des flaques où la lune se regarde. Toujours aux mêmes places. */
    if (o.relief && d > 9 && d < 420)
      for (let i = 0; i < 7; i++) {
        const x = (hasard(i, j * 3 + 1) - 0.5) * (260 + d * 1.6),
          X = oe.X(x, z);
        if (X < -20 || X > W + 20) continue;
        const r = o.relief(x, z);
        if (r < niveau + 0.6) continue;
        const Y = oe.Y(r, z) + s * 0.4,
          q = (0.8 + hasard(i, j + 9) * 2.2) * s;
        if (hasard(i, j + 60) < 0.42) {
          eclat(h.loin, X, Y, q * 3.4, Math.max(0.3, q * 0.34), 0.9);
          eclat(h.eclat, X - q * 0.4, Y - q * 0.05, q * 1.6, Math.max(0.12, q * 0.08), 0.35 + 0.2 * Math.sin(t * 0.8 + i + j));
        } else {
          poly(h.creux, [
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
          poly(melange(h.relief, h.rive, 0.5), [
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
    scintiller(oe, h, t, j, d, (x, z) => niveau + houle(x, z, t, pas) * force, o);
  }
  poserJusqua(0);
}
