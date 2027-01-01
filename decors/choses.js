/* ═════════════ LES CHOSES DE LA MER ═════════════ ce qu'on retrouve d'un décor à l'autre. Tout est en mètres, posé dans l'espace (volume.js). */
import { TAU, borne, entre, halo, hasard, lumiere, melange } from '../film/dessin.js';
import { AXE, K, PLAN, X0, Y0, relief } from '../monde/plan.js';
import { aPlat, lame } from '../monde/sable.js';
import { ALGUES, chemin } from './plat.js';
import { leFil, objet } from './volume.js';

export const BOIS = '#8a5f4c';
/* où est la lanterne, en mètres */
export const lampeEn = l => [(l.x - X0) / K + AXE, -(l.y - Y0) / K, PLAN - 0.3];
/* de combien la lanterne agit à cet endroit : 0 loin, 1 tout près */
export const pres = (l, x, y, z, r = 5) => {
  const [a, b, c] = lampeEn(l);
  return l.lum * borne(1 - Math.hypot(a - x, (b - y) * 0.5, c - z) / r, 0, 1);
};
/* une flaque : la même eau que celle des creux (monde/sable.js), mais là où on la veut. Elle reste à plat : si le sable monte ou descend, elle est plus courte qu'on ne l'a demandée. */
export const flaque = (x, z, long, l, cle = 1) => {
  const q = { ...aPlat(x, z, long), z, l, cle };
  /* couchée sur le sable, elle ne passe qu'après tout celui qu'elle touche */
  return { z: z - l * 1.2, dessin: (oe, lampe, t) => lame(q, oe, lampe, t) };
};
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
   breches : [[bord, u0, u1, k0, k1]…] là où les planches ont cédé ; nue : il ne reste que les couples, et casse la part de ceux qui sont brisés ;
   lot : combien de morceaux d'une même planche prennent la même lumière, et se peignent d'un seul geste ; alors ses bois ronds se peignent à plat */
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
    lot = 1,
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
          const morceau = i => [
            P(U(i) + biais(i), a, s),
            P(U(i + 1) + biais(i + 1), a, s),
            P(U(i + 1) - biais(i + 1), b, s),
            P(U(i) - biais(i), b, s),
          ];
          for (let i = 0; i < N; i += lot)
            v.faces(
              c,
              Array.from({ length: Math.min(lot, N - i) }, (_, q) => morceau(i + q)),
              o,
            );
          /* le jour entre deux planches, d'un bout à l'autre */
          if (j)
            v.faces(
              '#1a1026',
              Array.from({ length: N }, (_, i) => [
                P(U(i), a - 0.008, s),
                P(U(i + 1), a - 0.008, s),
                P(U(i + 1), a + 0.008, s),
                P(U(i), a + 0.008, s),
              ]),
              { avant: 0.06, a: 0.5, ...o },
            );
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
  const cote = (u, s) => chemin(5, k => P(u, 0.02 + k * 0.97, s * 0.97)),
    /* un bois rond, le long de L ; à plat, c'est un ruban tourné vers nous */
    long = (c, L, r, o) => {
      if (lot === 1) return v.tube(c, L, r, { cotes: 4, ...o });
      for (let i = 0; i < L.length - 1; i += lot * 2)
        v.faces(
          c,
          L.slice(i, i + lot * 2 + 1)
            .slice(0, -1)
            .map((p, k) => leFil(p, L[i + k + 1], r)),
          o,
        );
    };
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
      for (let u = u0 - 0.02; u <= u1 + 0.02; u += 0.026) long('#6b4238', cote(u, s), l * 0.018, { avant: -0.3, ...o });
    for (const s of bords)
      long(
        '#d8a884',
        chemin(n, u => P(u, 0, s)),
        l * 0.022,
        { avant: lot > 1 ? 0.6 : 0.05, ...o },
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
  const mailles = [];
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) mailles.push(leFil(P(i, j), P(i + 1, j + 1), w), leFil(P(i + 1, j), P(i, j + 1), w));
  v.faces(c, mailles);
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
