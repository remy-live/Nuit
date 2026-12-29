/* ═════════════ LES CHOSES DE LA MER ═════════════ ce qu'on retrouve d'un décor à l'autre. Tout est en mètres, posé dans l'espace (volume.js). */
import { T, TAU, borne, eclat, entre, halo, hasard, lumiere, melange } from '../film/dessin.js';
import { NUIT } from '../monde/paysage.js';
import { AXE, K, PLAN, X0, Y0, relief } from '../monde/plan.js';
import { ALGUES, chemin } from './plat.js';
import { objet } from './volume.js';

export const BOIS = '#8a5f4c';
/* où est la lanterne, en mètres */
export const lampeEn = l => [(l.x - X0) / K + AXE, -(l.y - Y0) / K, PLAN - 0.3];
/* de combien la lanterne agit à cet endroit : 0 loin, 1 tout près */
export const pres = (l, x, y, z, r = 5) => {
  const [a, b, c] = lampeEn(l);
  return l.lum * borne(1 - Math.hypot(a - x, (b - y) * 0.5, c - z) / r, 0, 1);
};
/* une flaque : la mer a oublié un peu d'elle-même ; la lune s'y regarde. L'eau est à plat : là où le sable monte ou descend trop vite, elle est plus courte qu'on ne l'a demandée */
export const flaque = (x, z, long, rz, cle = 1, y = relief(x, z) + 0.04) => {
  const penche = r =>
    Math.max(Math.abs(relief(x - r, z) - y), Math.abs(relief(x + r, z) - y)) > 0.18 + 0.005 * Math.max(0, z - PLAN);
  let rx = 0.6;
  while (rx < long && !penche(rx)) rx += 0.2;
  return eauDormante(x, z, Math.min(rx, long), rz, cle, y);
};
const eauDormante = (x, z, rx, rz, cle, y) => ({
  /* elle est couchée sur le sable : elle ne passe qu'après tout celui qu'elle touche */
  z: z - rz * 1.15,
  dessin(oe, l, t) {
    const n = 18,
      P = chemin(n - 1, u => {
        const a = u * TAU * (1 - 1 / n),
          r = 0.82 + 0.3 * hasard(Math.round(u * n), cle);
        return [x + Math.cos(a) * rx * r, y, z + Math.sin(a) * rz * r];
      });
    const bord = (k, dy) => P.map(p => [x + (p[0] - x) * k, y + dy, z + (p[2] - z) * k]);
    const V = objet(0, v => {
      v.face(melange(NUIT.relief, NUIT.creux, 0.55), bord(1.05, -0.01), { nu: 1, avant: -0.3 });
      v.face('#1d3c58', P, { nu: 1 });
      v.face(
        '#2c5672',
        bord(0.8, 0).map(([a, b, c]) => [a, b, c + rz * 0.12]),
        { nu: 1, avant: 0.1 },
      );
      v.face(
        '#4a7a92',
        bord(0.5, 0).map(([a, b, c]) => [a, b, c + rz * 0.3]),
        { nu: 1, avant: 0.2 },
      );
    });
    V.dessin(oe, l, t);
    /* la lune, puis la lanterne */
    const s = oe.S(z),
      lx = T.W * 0.2 - oe.x * 0.05;
    for (let i = 0; i < 6; i++) {
      const w = z + rz * 0.6 * (hasard(i, cle + 9) * 2 - 1),
        X = oe.X(x + rx * 0.7 * (hasard(i, cle) * 2 - 1), w),
        q = Math.max(0, Math.sin(t * (0.6 + 0.4 * hasard(i, 3)) + i * 2)),
        c = Math.exp(-(((X - lx) / 60) ** 2));
      eclat(NUIT.eclat, X, oe.Y(y, w), s * 0.5, borne(s * 0.03, 0.1, 0.5), (0.18 + 0.6 * c) * q);
    }
    const [a, b] = lampeEn(l),
      e = pres(l, x, b, z, rx + 5);
    if (e > 0.05 && Math.abs(a - x) < rx * 0.9)
      for (let i = 0; i < 4; i++)
        eclat('#ffc878', oe.X(a, z) + Math.sin(t * 2 + i) * 0.8, oe.Y(y, z + rz * (0.5 - i * 0.3)), s * 0.22, 0.4, 0.7 * e);
  },
});
/* les rides du sable, comme la mer les a laissées : des rangs de petites crêtes, qui s'interrompent et reprennent. Le côté du large est clair, l'autre dans l'ombre. */
const calme = (u, v) => 0.5 + 0.5 * Math.sin(u * 0.31 + 1.7 * Math.sin(v * 0.43)) * Math.cos(v * 0.27 + Math.sin(u * 0.17));
export const rides = (z0, z1, pas = 0.5) => {
  const R = [];
  for (let j = 0, z = z0; z < z1; j++, z += pas * (1 + Math.max(0, z - PLAN) * 0.12)) R.push(ride(z, j, pas));
  return R;
};
const ride = (z, j, pas) =>
  objet(z - pas * 0.7, v => {
    const { oe } = v,
      d = z - oe.z;
    if (d < 1.2) return;
    const m = ((T.W / 2) * d) / oe.f + 3,
      L = 1.5 + Math.max(0, z - PLAN) * 0.1;
    for (let i = Math.floor((oe.x - m) / L); i < (oe.x + m) / L; i++) {
      const k = calme(i * L, z) - 0.34 + 0.3 * (hasard(i, j + 400) - 0.5);
      if (k < 0) continue;
      const e = pas * (0.12 + 0.3 * Math.min(1, k * 2)),
        x = (i + 0.5 * (j % 2) + 0.3 * hasard(i, j)) * L,
        U = [0, 0.32, 0.68, 1],
        rang = q =>
          U.map(u => {
            const a = x + u * L * 1.12,
              c = z + 0.18 * Math.sin(a * 0.9 + j) + 0.1 * Math.sin(a * 2.3 + j * 2) + e * q * Math.sin(u * Math.PI);
            return [a, relief(a, c) + 0.03, c];
          }),
        [h, c, b] = [rang(1), rang(0), rang(-1.2)];
      v.face(NUIT.creux, [...c, ...b.reverse()], { nu: 1, a: 0.3 });
      v.face(NUIT.rive, [...h, ...c.reverse()], { nu: 1, a: 0.2 });
    }
  });
/* un pieu dans le sable, son manteau de moules et d'algues, et parfois un bout de corde */
export const pieu = (x, z, h, o = {}) =>
  objet(z, (v, t) => {
    const y = (o.y ?? relief(x, z)) - 0.3,
      p = o.penche || 0,
      r = o.r || 0.13,
      haut = [x + p * h, y + h, z];
    v.tube(o.c || BOIS, [[x, y, z], [x + p * h * 0.5, y + h * 0.5, z], haut], k => r * (1 - 0.2 * k), { cotes: 6 });
    v.tube(
      '#3a3350',
      [
        [x, y, z],
        [x + p * h * 0.2, y + h * 0.2, z],
        [x + p * h * 0.36, y + h * 0.36, z],
      ],
      k => r * (1.5 - 0.4 * k),
      {
        cotes: 6,
        avant: 0.05,
      },
    );
    for (let i = 0; i < 7; i++) {
      const a = (i / 6 - 0.5) * 2,
        u = 0.3 + 0.08 * hasard(i, x),
        [X, Y] = [x + p * h * u + a * r * 1.1, y + h * u],
        b = Math.sin(t * 0.8 + i) * 0.03,
        e = 0.3 + 0.4 * hasard(i, x + 2);
      v.face(
        ALGUES[i % 4],
        [
          [X - 0.03, Y, z - 0.2],
          [X + 0.03, Y, z - 0.2],
          [X + 0.03 + b, Y - e * 0.6, z - 0.2],
          [X + b * 2, Y - e, z - 0.2],
          [X - 0.03 + b, Y - e * 0.6, z - 0.2],
        ],
        { avant: 0.25 },
      );
    }
  });
/* une corde qui pend entre deux points */
export const corde = (a, b, mou, c = '#a8834c', r = 0.03) =>
  objet((a[2] + b[2]) / 2, v =>
    v.tube(
      c,
      chemin(10, u => [entre(a[0], b[0], u), entre(a[1], b[1], u) - mou * 4 * u * (1 - u), entre(a[2], b[2], u)]),
      r,
      { cotes: 3 },
    ),
  );
/* un fanal qu'on a laissé brûler */
export const feu = (x, y, z, f = 1) => ({
  z,
  dessin(oe, l, t) {
    const s = oe.S(z),
      [X, Y] = [oe.X(x, z), oe.Y(y, z)],
      k = f * (0.9 + 0.1 * Math.sin(t * 9 + x));
    objet(0, v => {
      v.boite('#7d5a2c', x - 0.16, y - 0.26, z - 0.16, x + 0.16, y - 0.2, z + 0.16);
      v.boite('#ffd488', x - 0.11, y - 0.2, z - 0.11, x + 0.11, y + 0.16, z + 0.11, { nu: 1 });
      v.boite('#7d5a2c', x - 0.18, y + 0.16, z - 0.18, x + 0.18, y + 0.22, z + 0.18);
    }).dessin(oe, l, t);
    lumiere(() => halo('#ffb454', X, Y, s * 1.9, 0.5 * k, 5));
  },
});
/* une coque : de longues planches, de l'arrière à l'étrave. Elle est posée en (x, y, z), couchée de gite, piquée de tangage, tournée de cap.
   L, l, h : longueur, largeur, creux ; tons : du plat-bord à la quille ; chateau : de combien l'arrière est surélevé ;
   breches : [[bord, u0, u1, k0, k1]…] là où les planches ont cédé ; nue : il ne reste que les couples, et casse la part de ceux qui sont brisés */
export const coque = (
  v,
  {
    x,
    y,
    z,
    L,
    l,
    h,
    gite = 0,
    tangage = 0,
    cap = 0,
    tons,
    breches = [],
    chateau = 0,
    nue,
    pont,
    casse = 0.2,
    bords = [-1, 1],
    n = 14,
    m = 6,
    cle = 1,
    o = {},
  },
) => {
  const [cg, sg, ct, st, cc, sc] = [gite, tangage, cap].flatMap(a => [Math.cos(a), Math.sin(a)]),
    pose = ([a, b, c]) => {
      const [b1, c1] = [b * cg - c * sg, b * sg + c * cg],
        [a2, b2] = [a * ct - b1 * st, a * st + b1 * ct];
      return [x + a2 * cc - c1 * sc, y + b2, z + a2 * sc + c1 * cc];
    },
    /* u : de l'arrière à l'avant ; k : du plat-bord (0) à la quille (1) ; s : le bord */
    P = (u, k, s) => {
      const forme = Math.min(1, 0.72 + u * 1.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.45) / 0.55) ** 2.4)),
        livet = h * (0.16 * (2 * u - 0.9) ** 2 + 0.92) + chateau * borne((0.3 - u) / 0.06, 0, 1),
        large = (l / 2) * forme * Math.cos(k * 1.35) ** 0.62,
        quille = h * 0.24 * Math.max(0, u - 0.7) ** 1.2 * 2.2;
      return pose([(u - 0.5) * L + (u > 0.8 ? (1 - k) * L * 0.05 : 0), entre(livet, quille, k), s * large]);
    },
    ton = k => tons[Math.min(tons.length - 1, Math.floor(k * tons.length))],
    /* là où cette planche s'arrête et reprend */
    morceaux = (s, j) => {
      let R = [[0, 1]];
      breches.forEach(([b, u0, u1, k0, k1], q) => {
        const k = (j + 0.5) / m;
        if (b !== s || k < k0 || k > k1) return;
        const f = Math.sin(((k - k0) / (k1 - k0)) * Math.PI),
          e = (u1 - u0) * 0.3,
          [a, c] = [
            entre(u0 + e, u0, f) + e * 0.5 * (hasard(j, q + cle) - 0.5),
            entre(u1 - e, u1, f) + e * 0.5 * (hasard(j, q + cle + 9) - 0.5),
          ];
        R = R.flatMap(([p, r]) =>
          c <= p || a >= r
            ? [[p, r]]
            : [
                [p, a],
                [c, r],
              ].filter(([d, f]) => f - d > 0.004),
        );
      });
      return R;
    };
  if (!nue)
    for (const s of bords)
      for (let j = 0; j < m; j++) {
        const [a, b] = [j / m, (j + 1) / m],
          c = melange(ton((j + 0.5) / m), '#0b0718', 0.05 * (j % 2));
        for (const [u0, u1] of morceaux(s, j)) {
          const N = Math.max(1, Math.round((u1 - u0) * n)),
            U = i => entre(u0, u1, i / N),
            biais = i => (i === 0 && u0 > 0 ? 0.012 : i === N && u1 < 1 ? -0.012 : 0) * (j % 2 ? 1 : -1);
          for (let i = 0; i < N; i++) {
            v.face(
              c,
              [
                P(U(i) + biais(i), a, s),
                P(U(i + 1) + biais(i + 1), a, s),
                P(U(i + 1) - biais(i + 1), b, s),
                P(U(i) - biais(i), b, s),
              ],
              o,
            );
            /* le jour entre deux planches */
            if (j)
              v.face(
                '#1a1026',
                [P(U(i), a - 0.008, s), P(U(i + 1), a - 0.008, s), P(U(i + 1), a + 0.008, s), P(U(i), a + 0.008, s)],
                { avant: 0.06, a: 0.5, ...o },
              );
          }
        }
      }
  /* le tableau arrière */
  if (!nue)
    for (let j = 0; j < m; j++)
      v.face(
        melange(ton((j + 0.5) / m), '#0b0718', 0.16),
        [P(0, j / m, -1), P(0, j / m, 1), P(0, (j + 1) / m, 1), P(0, (j + 1) / m, -1)],
        o,
      );
  /* les membrures, le plat-bord, la quille */
  const cote = (u, s) => chemin(5, k => P(u, 0.02 + k * 0.97, s * 0.97));
  if (nue) {
    for (let i = 0; i <= n; i++)
      for (const s of bords)
        v.tube(
          melange(BOIS, '#c9b4a8', 0.25 * hasard(i, cle)),
          cote(i / n, s).slice(hasard(i, cle + s) < casse ? 3 : 0),
          l * 0.022,
          { cotes: 4, ...o },
        );
  } else {
    /* par la brèche, le noir de la cale */
    for (const [s, u0, u1, k0, k1] of breches)
      v.face(
        '#150e24',
        [
          P(u0 - 0.03, k0 - 0.04, s * 0.94),
          P(u1 + 0.03, k0 - 0.04, s * 0.94),
          P(u1 + 0.03, k1 + 0.06, s * 0.94),
          P(u0 - 0.03, k1 + 0.06, s * 0.94),
        ],
        { nu: 1, avant: -0.6, ...o },
      );
    for (const [s, u0, u1] of breches)
      for (let u = u0 - 0.02; u <= u1 + 0.02; u += 0.026)
        v.tube('#6b4238', cote(u, s), l * 0.018, { cotes: 4, avant: -0.3, ...o });
    for (const s of bords)
      v.tube(
        '#d8a884',
        chemin(n, u => P(u, 0, s)),
        l * 0.022,
        { cotes: 4, avant: 0.05, ...o },
      );
  }
  v.tube(
    '#4a2f3a',
    chemin(8, u => P(u, 1, 0)),
    l * 0.03,
    { cotes: 4, ...o },
  );
  if (pont)
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n];
      v.face('#8d634c', [P(a, 0.14, -1), P(b, 0.14, -1), P(b, 0.14, 1), P(a, 0.14, 1)], o);
    }
  return { P, pose };
};
/* une vergue, un mât : du bois rond qui s'affine */
export const espar = (v, a, b, r, c = BOIS, o = {}) =>
  v.tube(c, [a, milieuDe(a, b, 0.5), b], k => r * (1 - 0.4 * k), { cotes: 6, ...o });
const milieuDe = (a, b, k) => a.map((q, i) => entre(q, b[i], k));
/* un filet entre quatre coins ; il pend un peu en son milieu */
export const filet = (v, A, B, C, D, n, m, c = '#8fa08a', w = 0.014) => {
  const P = (i, j) => {
    const [u, k] = [i / n, j / m],
      p = milieuDe(milieuDe(A, B, u), milieuDe(D, C, u), k);
    p[1] -= Math.sin(u * Math.PI) * 0.35;
    return p;
  };
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      v.fil(c, P(i, j), P(i + 1, j + 1), w);
      v.fil(c, P(i + 1, j), P(i, j + 1), w);
    }
  for (let i = 0; i <= n; i += 2)
    v.pierre(i % 4 ? '#d9683f' : '#e0b05a', ...P(i, 0), 0.09, 0.09, 0.09, { cotes: 5, etages: 2, bosse: 0 });
};
/* une ancre plantée de travers, plus haute qu'elle */
export const ancre = (x, z, h, p, y = relief(x, z)) =>
  objet(z, v => {
    const c = '#6a4a4e',
      S = (a, b) => [
        x + (a * Math.cos(p) - b * Math.sin(p)) * h,
        y - 0.25 * h + (a * Math.sin(p) + b * Math.cos(p)) * h,
        z + a * 0.3 * h,
      ];
    v.tube(c, [S(0, 0.05), S(0, 0.5), S(0, 1.1)], h * 0.05, { cotes: 5 });
    v.tube(
      c,
      chemin(8, u => S(Math.sin((u - 0.5) * 2.5) * 0.5, 0.52 - Math.cos((u - 0.5) * 2.5) * 0.5)),
      k => h * (0.03 + 0.03 * Math.sin(k * Math.PI)),
      { cotes: 5 },
    );
    v.tube('#8a6a55', [S(-0.32, 0.98), S(0.32, 0.98)], h * 0.04, { cotes: 5 });
    for (const s of [-1, 1]) v.face(c, [S(s * 0.52, 0.42), S(s * 0.36, 0.3), S(s * 0.3, 0.46)], { avant: 0.1 });
    v.tube(
      c,
      chemin(8, u => S(Math.cos(u * TAU) * 0.08, 1.17 + Math.sin(u * TAU) * 0.08)),
      h * 0.02,
      { cotes: 4 },
    );
  });
