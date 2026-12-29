/* ═════════════ BÂTIR ═════════════ de quoi faire un port et des rues : des maisons, des murs, un pavé, des arches. Tout a passé des siècles sous l'eau : il en reste une ligne verte sur les murs. */
import { T, TAU, borne, entre, halo, hasard, lumiere, melange } from '../film/dessin.js';
import { PLAN } from '../monde/plan.js';
import { ALGUES, chemin } from './plat.js';
import { objet } from './volume.js';

export const PIERRE = '#77657c',
  ARDOISE = '#47466a',
  JOINT = '#241c36',
  VASE = '#34504e';
/* la trace de la mer : sous cette hauteur, les murs ont verdi */
const verdi = (c, y, o) => melange(c, VASE, 0.62 * Math.max(0, Math.min(1, 1 - (y - o.y) / (o.maree ?? 2.6))));

/* un mur de pierres : ses rangs sont de travers, son pied est vert */
export const mur = (v, x0, x1, y0, y1, z, o = {}) => {
  const m = Math.max(1, Math.round((y1 - y0) / (o.rang || 0.5)));
  for (let j = 0; j < m; j++) {
    const [a, b] = [entre(y0, y1, j / m), entre(y0, y1, (j + 1) / m)];
    v.pan(
      verdi(o.c || PIERRE, (a + b) / 2, { y: y0, ...o }),
      [x0, a, z],
      [x1, a, z],
      [x1, b, z],
      [x0, b, z],
      Math.max(1, Math.round((x1 - x0) / (o.long || 0.85))),
      1,
      {
        joint: JOINT,
        grain: o.grain ?? 0.07,
        travers: 0.4,
        droit: 1,
        cle: j * 7 + (o.cle || 0),
        avant: o.avant,
      },
    );
  }
};
/* des algues qui pendent d'un rebord : de fines lanières, par touffes */
export const pendre = (v, x0, x1, y, z, n, l = 0.6, cle = 1) => {
  for (let i = 0; i < n * 3; i++) {
    const x = entre(x0, x1, (Math.floor(i / 3) + 0.5 + (hasard(i, cle) - 0.5) * 0.7) / n),
      h = l * (0.25 + 1.1 * hasard(i, cle + 1) ** 1.5),
      w = 0.022 + 0.02 * hasard(i, cle + 2),
      p = 0.05 * (hasard(i, cle + 3) - 0.5);
    v.face(
      ALGUES[i % ALGUES.length],
      [
        [x - w, y, z],
        [x + w, y, z],
        [x + w * 1.2 + p, y - h * 0.6, z],
        [x + p * 2, y - h, z],
        [x - w * 0.8 + p, y - h * 0.55, z],
      ],
      { avant: 0.12 },
    );
  }
};
/* une fenêtre sur une façade : son cadre, ses carreaux, ses volets. feu : quelqu'un, derrière */
const fenetre = (v, x, y, z, l, h, o = {}) => {
  const q = (a, b, c, d) => [
      [a, b, z],
      [c, b, z],
      [c, d, z],
      [a, d, z],
    ],
    [w, e] = [l / 2, 0.11];
  v.face('#8f7a88', q(x - w - e, y - e, x + w + e, y + h + e), { avant: 0.05 });
  v.face(o.feu ? '#ffb865' : '#14203a', q(x - w, y, x + w, y + h), { avant: 0.07, nu: o.feu ? 1 : 0 });
  if (o.feu) v.face('#ffe2a6', q(x - w * 0.7, y, x + w * 0.5, y + h * 0.6), { avant: 0.08, nu: 1 });
  else
    v.face(
      '#2c4460',
      [
        [x - w, y + h, z],
        [x - w * 0.1, y + h, z],
        [x - w, y + h * 0.35, z],
      ],
      { avant: 0.08 },
    );
  v.face('#3a2a3c', q(x - 0.03, y, x + 0.03, y + h), { avant: 0.1 });
  v.face('#3a2a3c', q(x - w, y + h * 0.55, x + w, y + h * 0.55 + 0.05), { avant: 0.1 });
  v.boite('#8f7a88', x - w - 0.18, y - 0.2, z - 0.16, x + w + 0.18, y - e, z, { avant: 0.1 });
  if (!o.volets) return;
  for (const s of [-1, 1]) {
    const p = o.pend && s > 0 ? 0.16 : 0,
      [a, b] = [x + s * (w + 0.1), x + s * (w + 0.1 + w * 0.95)];
    const P = [
      [a, y - 0.05, z - 0.05],
      [b, y - 0.05 - p, z - 0.09],
      [b, y + h + 0.05 - p, z - 0.09],
      [a, y + h + 0.05, z - 0.05],
    ];
    v.pan(o.volets, ...P, 3, 1, { grain: 0.12, avant: 0.14, joint: '#231a34' });
  }
};
/* une porte, sous son arc de pierre */
const porte = (v, x, y, z, l, h, c) => {
  const w = l / 2,
    arc = (r, k) => [
      [x - r, y, z],
      [x + r, y, z],
      ...chemin(8, u => [x + Math.cos(u * Math.PI) * r, y + h - w + k + Math.sin(u * Math.PI) * r, z]),
    ];
  v.face('#8f7a88', arc(w + 0.2, 0), { avant: 0.05 });
  v.face(c, arc(w, 0), { avant: 0.08 });
  for (const u of [-0.5, 0, 0.5])
    v.face(
      '#1c142c',
      [
        [x + u * w - 0.015, y, z],
        [x + u * w + 0.015, y, z],
        [x + u * w + 0.015, y + h - 0.12, z],
        [x + u * w - 0.015, y + h - 0.12, z],
      ],
      { avant: 0.1 },
    );
  v.face(
    '#c9954a',
    chemin(5, u => [x + w * 0.62 + Math.cos(u * TAU) * 0.05, y + h * 0.42 + Math.sin(u * TAU) * 0.05, z]),
    { avant: 0.12 },
  );
  v.boite('#7d6b80', x - w - 0.3, y - 0.3, z - 0.5, x + w + 0.3, y + 0.02, z, { avant: 0.05 });
};
/* une maison. x0, x1 : ses murs · z : sa façade · p : sa profondeur · y : son pied · h : la hauteur du mur · t : celle du toit
   pignon : elle nous montre son pignon, sinon la pente de son toit · colombes : des pans de bois · fen : [[x, y, l, h, options]…], x de 0 à 1 · porte : [x, l, h, couleur] */
export const maison = o =>
  objet(o.z + 0.1, v => {
    const { x0, x1, z, p = 8, y, h, t, c = '#8a7488', cle = 1, bois = '#4a3240', socle = 1.1, toit = ARDOISE } = o,
      [W, xm, Z] = [x1 - x0, (x0 + x1) / 2, z + p],
      Y = y + h;
    mur(v, x0, x1, y - 0.6, y + socle, z, { cle, maree: 3.4 });
    /* l'enduit, par larges plaques, qui verdit vers le bas */
    const m = Math.round((h - socle) / 0.9),
      murs = (A, B, n, k) => {
        for (let j = 0; j < m; j++) {
          const [a, b] = [entre(y + socle, Y, j / m), entre(y + socle, Y, (j + 1) / m)];
          v.pan(
            verdi(c, (a + b) / 2, { y, maree: 3.4 }),
            [A[0], a, A[1]],
            [B[0], a, B[1]],
            [B[0], b, B[1]],
            [A[0], b, A[1]],
            n,
            1,
            { grain: 0.012, travers: 0.5, cle: cle + j * 5 + k },
          );
        }
      };
    murs([x0, z], [x1, z], Math.max(2, Math.round(W / 1.3)), 0);
    /* de côté, le mur monte en pointe sous le toit */
    const flanc = x =>
      !o.pignon &&
      v.face(
        melange(c, '#0b0718', 0.04),
        [
          [x, Y, z],
          [x, Y, Z],
          [x, Y + t, z + p / 2],
        ],
        { avant: 0.4 },
      );
    if (v.oe.x < x0) {
      flanc(x0);
      murs([x0, Z], [x0, z], 4, 40);
      v.pan(verdi(PIERRE, y, { y }), [x0, y - 0.6, Z], [x0, y - 0.6, z], [x0, y + socle, z], [x0, y + socle, Z], 7, 3, {
        joint: JOINT,
        cle,
      });
    }
    if (v.oe.x > x1) {
      flanc(x1);
      murs([x1, z], [x1, Z], 4, 60);
      v.pan(verdi(PIERRE, y, { y }), [x1, y - 0.6, z], [x1, y - 0.6, Z], [x1, y + socle, Z], [x1, y + socle, z], 7, 3, {
        joint: JOINT,
        cle,
      });
    }
    const S = (a, b, d, e, w = 0.09) => {
      const n = Math.hypot(d - a, e - b),
        [i, j] = [((e - b) / n) * w, ((a - d) / n) * w];
      v.face(
        bois,
        [
          [a - i, b - j, z],
          [a + i, b + j, z],
          [d + i, e + j, z],
          [d - i, e - j, z],
        ],
        { avant: 0.03 },
      );
    };
    if (o.colombes) {
      const B = y + socle + (o.etage || 1.7),
        n = Math.round(W / 1.05);
      for (const q of [B, Y - 0.1]) S(x0, q, x1, q, 0.11);
      if (h - socle > 5) S(x0, (B + Y) / 2, x1, (B + Y) / 2, 0.1);
      for (let i = 0; i <= n; i++) S(entre(x0 + 0.09, x1 - 0.09, i / n), B, entre(x0 + 0.09, x1 - 0.09, i / n), Y);
      S(x0 + 0.1, B, x0 + W / n, Y);
      S(x1 - 0.1, B, x1 - W / n, Y);
    }
    if (o.pignon) {
      /* le pignon, puis ses deux pentes, qui débordent */
      const n = 5;
      for (let j = 0; j < n; j++) {
        const [a, b] = [j / n, (j + 1) / n],
          f = k => (W / 2) * (1 - k);
        v.pan(
          c,
          [xm - f(a), Y + t * a, z],
          [xm + f(a), Y + t * a, z],
          [xm + f(b), Y + t * b, z],
          [xm - f(b), Y + t * b, z],
          Math.max(1, 4 - j),
          1,
          { grain: 0.012, cle: cle + j },
        );
      }
      if (o.colombes) {
        S(xm, Y, xm, Y + t * 0.96);
        S(xm - W * 0.25, Y, xm - W * 0.25, Y + t * 0.48);
        S(xm + W * 0.25, Y, xm + W * 0.25, Y + t * 0.48);
        S(xm - W * 0.27, Y + t * 0.46, xm + W * 0.27, Y + t * 0.46);
      }
      for (const s of [-1, 1]) {
        const [a, b] = [
          [xm + s * (W / 2 + 0.35), Y - (t * 0.35) / (W / 2)],
          [xm, Y + t],
        ];
        /* on ne voit une pente que si l'œil est de son côté */
        if ((v.oe.x - a[0]) * s * t + (v.oe.y - a[1]) * (W / 2) > 0)
          v.pan(toit, [a[0], a[1], z - 0.35], [a[0], a[1], Z], [b[0], b[1], Z], [b[0], b[1], z - 0.35], 9, 6, {
            joint: '#1b1630',
            decale: 1,
            cle,
            avant: 1.2,
          });
        v.face(melange(toit, '#cdb3cb', 0.22), [
          [a[0], a[1], z - 0.35],
          [b[0], b[1], z - 0.35],
          [b[0], b[1] - 0.24, z - 0.35],
          [a[0] - s * 0.1, a[1] - 0.2, z - 0.35],
        ]);
      }
      v.fil(bois, [xm, Y + t, z - 0.3], [xm, Y + t + 0.8, z - 0.3], 0.03);
    } else {
      v.pan(
        toit,
        [x0 - 0.2, Y - 0.12, z - 0.4],
        [x1 + 0.2, Y - 0.12, z - 0.4],
        [x1 + 0.05, Y + t, z + p / 2],
        [x0 - 0.05, Y + t, z + p / 2],
        Math.round(W / 0.62),
        9,
        { joint: '#1b1630', decale: 1, grain: 0.13, cle },
      );
      v.boite(melange(bois, '#cdb3cb', 0.12), x0 - 0.2, Y - 0.24, z - 0.42, x1 + 0.2, Y - 0.1, z - 0.3, { avant: 0.1 });
      pendre(v, x0, x1, Y - 0.2, z - 0.44, Math.round(W * 1.3), 0.7, cle);
      if (o.lucarne) {
        const a = entre(x0, x1, o.lucarne),
          b = Y + t * 0.26,
          Q = z + p * 0.1;
        v.boite(c, a - 0.6, b - 0.4, Q, a + 0.6, b + 0.9, Q + 2);
        fenetre(v, a, b, Q, 0.6, 0.7, { feu: o.lucarneFeu });
        for (const s of [-1, 1])
          v.face(
            melange(toit, '#ffffff', s < 0 ? 0.1 : 0),
            [
              [a, b + 1.6, Q - 0.2],
              [a + s * 0.85, b + 0.8, Q - 0.2],
              [a + s * 0.85, b + 0.8, Q + 2.4],
              [a, b + 1.6, Q + 2.4],
            ],
            { avant: 0.6 },
          );
        v.face(
          c,
          [
            [a - 0.6, b + 0.9, Q],
            [a + 0.6, b + 0.9, Q],
            [a, b + 1.5, Q],
          ],
          { avant: 0.1 },
        );
      }
    }
    if (o.cheminee) {
      const a = entre(x0, x1, o.cheminee),
        d = o.pignon ? z + p * 0.4 : z + p * 0.5 - 0.1,
        b = Y + (o.pignon ? t * (1 - Math.abs(o.cheminee - 0.5) * 2) : t) - 1.4;
      v.boite('#7a5a62', a - 0.4, b, d, a + 0.4, b + 2.4, d + 0.7);
      v.boite('#8f7a88', a - 0.5, b + 2.4, d - 0.1, a + 0.5, b + 2.58, d + 0.8);
    }
    for (const [u, b, l, k, q] of o.fen || []) fenetre(v, entre(x0, x1, u), y + b, z, l, k, q);
    if (o.porte) porte(v, entre(x0, x1, o.porte[0]), y, z, ...o.porte.slice(1));
    o.plus?.(v);
  });
/* la lumière d'une fenêtre, dans l'air */
export const lueurDe = (x, y, z, r = 2.4) => ({
  z: z - 0.4,
  dessin(oe) {
    const s = oe.S(z);
    lumiere(() => halo('#ffb454', oe.X(x, z), oe.Y(y, z), s * r, 0.42, 5));
  },
});
/* le pavé : des pierres que les pas ont usées, d'une façade jusqu'à nous. sol(x) : sa hauteur ; marches : là où elle change. Chaque palier a son pavage, chaque marche son nez de pierre. */
export const pave = (x0, x1, z0, z1, sol, marches = [], o = {}) =>
  objet(z1, v => {
    const { long = 0.9, large = 0.62, c = '#6b5a72' } = o,
      m = Math.round((z1 - z0) / large),
      bout = T.W / 2 / v.oe.f,
      M = [x0, ...marches, x1],
      e = 0.03;
    for (let p = 0; p + 1 < M.length; p++) {
      const [A, B] = [M[p], M[p + 1]],
        y = sol((A + B) / 2),
        n = Math.max(1, Math.round((B - A) / long));
      v.face(
        JOINT,
        [
          [A, y - 0.02, z0],
          [B, y - 0.02, z0],
          [B, y - 0.02, z1],
          [A, y - 0.02, z1],
        ],
        { avant: -40 },
      );
      for (let j = 0; j < m; j++) {
        const [a, b] = [entre(z0, z1, j / m), entre(z0, z1, (j + 1) / m)],
          f = n > 1 && j % 2 ? 0.5 : 0;
        if (b < v.oe.z + 0.8) continue;
        for (let i = f ? -1 : 0; i < n; i++) {
          const u = k => entre(A, B, borne((i + f + k) / n + (0.1 * (hasard(i + k, j + p * 9) - 0.5)) / n, 0, 1)),
            [g, d] = [u(0), u(1)];
          if (d - g < 0.05 || Math.abs((g + d) / 2 - v.oe.x) > (b - v.oe.z) * bout + 1.5) continue;
          const h = hasard(i + p * 7, j + 3);
          v.face(melange(c, h > 0.5 ? '#cdb3cb' : '#0b0718', Math.abs(h - 0.5) * 0.16), [
            [g + e, y, a + e],
            [d - e, y, a + e],
            [d - e, y, b - e],
            [g + e, y, b - e],
          ]);
        }
        /* la contremarche, et le nez de la marche */
        if (p) {
          const q = sol(A - 0.05),
            [bas, haut] = [Math.min(q, y), Math.max(q, y)],
            k = q < y ? 0 : 0.3;
          v.face(
            '#857288',
            [
              [A, bas, a],
              [A, bas, b],
              [A, haut, b],
              [A, haut, a],
            ],
            { avant: 0.1 },
          );
          v.face(
            '#9a889c',
            [
              [A - k, haut + 0.005, a],
              [A - k + 0.3, haut + 0.005, a],
              [A - k + 0.3, haut + 0.005, b],
              [A - k, haut + 0.005, b],
            ],
            { avant: 0.12 },
          );
        }
      }
    }
  });
/* une arche entre deux murs. p : son épaisseur */
export const arche = (x0, x1, y, z, h, haut, p, o = {}) =>
  objet(z + p, v => {
    const xm = (x0 + x1) / 2,
      r = (x1 - x0) / 2 - (o.pied || 0.35),
      n = 9,
      P = (k, q) => [xm + Math.cos(k * Math.PI) * q, y + h - r + Math.sin(k * Math.PI) * q];
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [x0, xm - r] : [xm + r, x1];
      mur(v, a, b, y - 0.3, y + h - r, z, { cle: s + 3, long: 0.6 });
      /* l'épaisseur du mur, sous l'arche */
      const c = s < 0 ? b : a;
      v.pan(
        melange(PIERRE, '#0b0718', 0.3),
        [c, y - 0.3, z],
        [c, y - 0.3, z + p],
        [c, y + h - r, z + p],
        [c, y + h - r, z],
        3,
        5,
        { joint: JOINT, avant: -0.2 },
      );
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n],
        [q, w, e, f] = [P(a, r), P(b, r), P(b, r + 0.5), P(a, r + 0.5)];
      v.face(
        melange(o.c || '#8f7a88', '#0b0718', 0.16 * hasard(i, 3)),
        [
          [...q, z],
          [...w, z],
          [...e, z],
          [...f, z],
        ],
        { avant: 0.1 },
      );
      v.face(melange(PIERRE, '#0b0718', 0.36), [
        [...q, z],
        [...w, z],
        [...w, z + p],
        [...q, z + p],
      ]);
      /* le mur au-dessus */
      const g = k => [xm + ((k[0] - xm) / Math.max(0.001, k[1] - y)) * 0 + k[0], y + haut];
      v.face(melange(PIERRE, i % 2 ? '#ffffff' : '#0b0718', 0.05), [
        [...f, z],
        [...e, z],
        [...g(e), z],
        [...g(f), z],
      ]);
    }
    mur(v, x0, xm - r - 0.5, y + h - r, y + haut, z, { cle: 9, maree: 0 });
    mur(v, xm + r + 0.5, x1, y + h - r, y + haut, z, { cle: 11, maree: 0 });
    v.boite('#8f7a88', x0 - 0.1, y + haut, z - 0.12, x1 + 0.1, y + haut + 0.16, z + p + 0.1, { n: [6, 1, 1], joint: JOINT });
    pendre(v, xm - r, xm + r, y + h + 0.1, z - 0.05, 7, 0.8, 5);
  });
/* une lanterne de rue, au bout de son bras de fer */
export const reverbere = (x, y, z, s, allume = 0) => ({
  z: z - 0.3,
  dessin(oe, l, t) {
    objet(0, v => {
      const f = '#2a2038',
        a = x + s * 0.9;
      v.fil(f, [x, y, z], [a, y + 0.05, z], 0.035);
      v.fil(f, [x, y - 0.7, z], [x + s * 0.5, y, z], 0.025);
      v.fil(f, [a, y + 0.05, z], [a, y - 0.14, z], 0.02);
      v.boite(f, a - 0.17, y - 0.18, z - 0.17, a + 0.17, y - 0.12, z + 0.17);
      v.boite(allume ? '#ffd488' : '#27405a', a - 0.13, y - 0.56, z - 0.13, a + 0.13, y - 0.18, z + 0.13, { nu: allume });
      v.boite(f, a - 0.1, y - 0.62, z - 0.1, a + 0.1, y - 0.56, z + 0.1);
    }).dessin(oe, l, t);
    if (allume) lueurDe(x + s * 0.9, y - 0.36, z, 3).dessin(oe);
  },
});
/* un tonneau, une caisse, un casier à homards */
export const tonneau = (x, y, z, r = 0.34, c = '#8a5f4c') =>
  objet(z, v => {
    v.tube(
      c,
      [0, 0.25, 0.5, 0.75, 1].map(u => [x, y + u * r * 2.7, z]),
      u => r * (0.8 + 0.24 * Math.sin(u * Math.PI)),
      { cotes: 9 },
    );
    for (const u of [0.2, 0.8])
      v.tube(
        '#4a3c50',
        [
          [x, y + u * r * 2.7 - 0.03, z],
          [x, y + u * r * 2.7 + 0.03, z],
        ],
        r * (0.8 + 0.24 * Math.sin(u * Math.PI)) + 0.015,
        { cotes: 9, avant: 0.05 },
      );
    v.face(
      melange(c, '#0b0718', 0.3),
      chemin(8, u => [x + Math.cos(u * TAU) * r * 0.78, y + r * 2.7, z + Math.sin(u * TAU) * r * 0.78]),
      { avant: 0.05 },
    );
  });
export const casier = (x, y, z, l = 0.8) =>
  objet(z, v => {
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const a = x + (i / n - 0.5) * l;
      v.tube(
        '#8f7a58',
        chemin(6, u => [a, y + Math.sin(u * Math.PI) * l * 0.5, z + Math.cos(u * Math.PI) * l * 0.32]),
        0.02,
        { cotes: 3 },
      );
    }
    for (const u of [0.05, 0.3, 0.5, 0.7])
      v.fil(
        '#6f5a48',
        [x - l / 2, y + Math.sin(u * Math.PI) * l * 0.5, z - Math.cos(u * Math.PI) * l * 0.32],
        [x + l / 2, y + Math.sin(u * Math.PI) * l * 0.5, z - Math.cos(u * Math.PI) * l * 0.32],
        0.018,
      );
  });
export const devant = PLAN - 1;
