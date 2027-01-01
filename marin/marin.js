/* ═════════════ LE MARIN ═════════════
   Une ombre à casquette. On ne voit jamais que sa silhouette : il fuit la lumière. Haut de 62, les pieds en 0, il regarde à droite. */
import { T, TAU, borne, entre, placer, poly } from '../film/dessin.js';
export const NOIR = '#090a14';
/* une courbe fermée qui passe par tous ses points, en peu de facettes */
export const souple = (P, n = 3) => {
  const L = P.length,
    q = [];
  for (let i = 0; i < L; i++) {
    const [a, b, c, d] = [P[(i + L - 1) % L], P[i], P[(i + 1) % L], P[(i + 2) % L]];
    for (let j = 0; j < n; j++) {
      const t = j / n,
        u = t * t,
        v = u * t;
      for (const k of [0, 1])
        q.push(
          0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v),
        );
    }
  }
  return q;
};
/* un membre : une cuisse, un mollet ; le genou plie vers l'avant (1) ou l'arrière (-1) */
const plier = ([x0, y0], [x1, y1], a, b, sens) => {
  const dx = x1 - x0,
    dy = y1 - y0,
    d = Math.min(a + b - 0.01, Math.hypot(dx, dy)),
    k = Math.atan2(dy, dx),
    q = Math.acos(borne((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  return [x0 + Math.cos(k - sens * q) * a, y0 + Math.sin(k - sens * q) * a];
};
const os = (c, [x0, y0], w0, [x1, y1], w1) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1,
    [u, v] = [(y1 - y0) / d, (x0 - x1) / d];
  poly(c, [
    ...[x0 + u * w0, y0 + v * w0, x1 + u * w1, y1 + v * w1, x1 + (u - v) * w1 * 0.7, y1 + (v + u) * w1 * 0.7],
    ...[x1 - (u + v) * w1 * 0.7, y1 - (v - u) * w1 * 0.7, x1 - u * w1, y1 - v * w1, x0 - u * w0, y0 - v * w0],
  ]);
};
const TETE = [
  [-3.2, 1.6],
  [-4, -2],
  [-4.1, -6],
  [-2, -9],
  [2.6, -9],
  [4, -6.4],
  [5.3, -4.3],
  [4.4, -3.4],
  [5, -1.2],
  [3.4, 1.6],
];
const CASQUETTE = [
  [-4.6, -6.6],
  [-5.8, -10],
  [-4.4, -13],
  [0, -14.4],
  [4.4, -13.4],
  [5.4, -10.2],
  [4.6, -8.4],
  [9, -6.8],
  [8.6, -6],
  [4, -6.8],
];
/* le pied d'un coureur : posé, il file sous lui ; levé, le talon remonte derrière, puis le genou passe devant */
const foulee = f => {
  f = ((f % 1) + 1) % 1;
  if (f < 0.36) return [entre(12, -15, f / 0.36), 0];
  const u = (f - 0.36) / 0.64,
    e = u * u * (3 - 2 * u);
  return [entre(-15, 12, e), -17 * Math.sin(Math.PI * u) ** 0.9 * (1 - 0.35 * u)];
};
/* phase : où il en est de sa foulée, en pas de deux · debout : de 0, il court, à 1, il ne bouge plus ; entre les deux, il marche · corde : pendu, il se laisse filer
   bas : à 1, il est accroupi · mains : où il les porte, [x, y] depuis ses pieds, et tient : de combien il les y a portées · baisse : sa tête se penche, en radians */
export const marin = (
  x,
  y,
  s,
  { sens = 1, phase = 0, debout = 0, corde = 0, bas = 0, mains = null, tient = 0, baisse = 0, t = 0, c = NOIR } = {},
) =>
  placer(x, y, s, 0, () => {
    T.g.scale(sens, 1);
    const court = 1 - debout,
      saut = corde ? 0 : -1.6 * court * Math.abs(Math.sin(phase * TAU)),
      H = corde ? [-3.4, -26] : [-3.5 * bas, entre(entre(-30.2, -27, court) + saut, -12.4, bas)],
      penche = corde ? -0.08 : entre(entre(0.02, 0.34, court), 0.72, bas),
      R = ([u, v]) => [H[0] + u * Math.cos(penche) - v * Math.sin(penche), H[1] + u * Math.sin(penche) + v * Math.cos(penche)],
      jambe = i => {
        const P = corde
            ? [
                [2.6, 0.5 - 3 * i],
                [1.4, 3 - 2 * i],
              ][i]
            : foulee(phase + i / 2).map((v, k) =>
                entre(k ? (i ? 0 : -4.2 * bas) : i ? entre(4, 7, bas) : entre(-4, -9, bas), v, court),
              ),
          A = [H[0] + (i ? 1.4 : -1.4), H[1]],
          G = plier(A, [P[0], P[1] - 1.8], 14.6, 14.2, 1),
          /* accroupi, il est sur la pointe du pied de derrière */
          a = corde ? 0.7 : borne(-P[1] / 12, 0, 1) * (P[0] < 0 ? 1.1 : 0.2) + (i ? 0 : 0.35 * bas);
        os(c, A, 3.3, G, 2.7);
        os(c, G, 2.6, [P[0], P[1] - 1.8], 1.7);
        const [k, q] = [Math.cos(a), Math.sin(a)],
          p = (u, v) => [P[0] + u * k - v * q, P[1] - 1.8 + u * q + v * k];
        poly(c, [...p(-2.2, -1.6), ...p(1.6, -1.9), ...p(6.4, 0.2), ...p(6.6, 1.8), ...p(-2.3, 1.8)]);
      },
      bras = i => {
        const E = R([0.6, -17.4]),
          b = court * Math.sin((phase + i / 2) * TAU),
          pend = corde
            ? [3 + 0.4 * i, -60 + 7 * i]
            : [E[0] + entre(0.6, 4, court) + 9 * b, E[1] + entre(18, 10, court) - 4.4 * b - 3 * Math.max(0, b)],
          M = mains?.[i] ? pend.map((v, k) => entre(v, mains[i][k], tient)) : pend,
          C = plier(E, M, 9.6, 9.4, -1);
        os(c, E, 2.7, C, 2.2);
        os(c, C, 2.1, M, 1.5);
        poly(c, [M[0] - 1.7, M[1] - 1.4, M[0] + 1.2, M[1] - 2.2, M[0] + 2.2, M[1] + 0.6, M[0] - 0.6, M[1] + 1.8]);
      },
      flotte = 1.6 * Math.sin(t * 17) + 1.2 * Math.sin(t * 11 + 1);
    bras(1);
    jambe(1);
    jambe(0);
    /* le caban : serré aux épaules, il s'ouvre en bas, et ses basques traînent derrière lui */
    const dos = corde
      ? [-8.6 - flotte * 0.5, 4.5 + flotte * 0.4]
      : [entre(-8.4, -13, court) - flotte * entre(0.3, 1, court), entre(7, 6, court) - flotte * 0.6 * court];
    poly(
      c,
      souple([
        ...[
          [-2.6, -20.6],
          [3, -20.4],
          [6, -17.4],
          [6.2, -10],
          [5.6, -3],
          [6.4, 5.4],
          [1.4, 7.4],
        ].map(R),
        ...[[dos[0] * 0.5, dos[1] + 2.4], dos, [-7.4, -4], [-6.6, -11], [-6.4, -17.6]].map(R),
      ]),
    );
    const [hx, hy] = R([1.8, -20]),
      [cb, sb] = [Math.cos(baisse), Math.sin(baisse)],
      tete = L => souple(L.map(([u, v]) => [hx + u * cb - v * sb + v * (corde ? 0.1 : -0.12), hy + v * cb + u * sb + u * 0.05]));
    poly(c, tete(TETE));
    poly(c, tete(CASQUETTE));
    bras(0);
  });
