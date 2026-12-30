/* ═════════════ LA FALAISE ═════════════ de près, la montagne est bâtie : de grandes dalles, dressées l'une devant l'autre, et des éclats dans leurs creux.
   Chaque bloc est un volume : une tablette où la lune se pose, une arête, une joue claire et une joue sombre ; il fait de l'ombre à ceux qui sont derrière. La paroi est calme : de grands pans, par endroits rompus en dalles plus petites, et quelques pierres tombées, qui dorment sur les tablettes.
   peindre(face, i, j) : la couleur d'une face. Elle dit où elle est (x, y), vers où elle regarde (n), et si c'est une tablette (haut). */
import { T, entre, hasard, horsDeVue, poly } from '../film/dessin.js';

/* trois tailles, des contreforts aux dalles : largeur, hauteur, tablette, saillie, et la part de la paroi qu'elles couvrent. De loin, on ne voit que les contreforts ; en approchant, le reste vient s'y ajouter. */
const TAILLES = [
  { w: 236, h: 370, e: 20, z: 96, part: 1 },
  { w: 124, h: 190, e: 8, z: 34, part: 0.72 },
  { w: 62, h: 98, e: 5, z: 15, part: 0.42 },
];
/* un hasard qui ne saute pas d'une place à l'autre */
const doucement = (u, v, k) => {
  const [i, j] = [Math.floor(u), Math.floor(v)],
    l = q => q * q * (3 - 2 * q),
    [a, b] = [l(u - i), l(v - j)];
  return entre(entre(hasard(i, j + k), hasard(i + 1, j + k), a), entre(hasard(i, j + 1 + k), hasard(i + 1, j + 1 + k), a), b);
};
/* la montagne a plié : ses couches penchent, tantôt d'un côté, tantôt de l'autre, et ses arêtes ne sont pas d'aplomb */
const plier = ([x, y, z]) => [
  x + 22 * (doucement(x / 260, y / 180, 300) - 0.5),
  y + 64 * (doucement(x / 300, y / 520, 360) - 0.5),
  z,
];
const blocs = new Map();
function bloc(n, i, j) {
  const cle = (n * 2048 + i + 1024) * 4096 + j + 2048;
  if (blocs.has(cle)) return blocs.get(cle);
  const { w, h, e, z, part } = TAILLES[n],
    s = k => hasard(i * 7 + n * 131 + k * 17, j * 11 + n * 57 + k * 5),
    /* elles vont par groupes : là où la paroi est rompue, elle l'est tout entière */
    rompue = !n || doucement((i * w) / 230 + n * 40, (j * h) / 290, 900) < 0.2 + 0.6 * part + 0.1 * (s(0) - 0.5);
  let b = null;
  if (rompue) {
    const cx = (i + 0.5 + (s(1) - 0.5) * 0.5) * w,
      y = (j + hasard(i, n + 70) + (s(2) - 0.5) * 0.4) * h,
      /* jamais deux pareilles, et assez hautes pour passer derrière celles d'en bas */
      W = w * (0.85 + 0.6 * s(3)),
      H = h * (1.25 + 0.5 * s(4)),
      d = (s(5) - 0.5) * 0.34 * W, // elle penche, à peine
      x = cx + W * (s(6) * 0.72 - 0.4), // son arête
      Z = z * (0.5 + 0.8 * s(7)),
      [y1, y2] = [y + W * 0.16 * s(8), y + W * 0.2 * s(9)],
      m = 0.3 + 0.36 * s(10);
    /* du haut vers le bas : le fond de la tablette, son bord, le milieu, le pied ; chaque fois à gauche, sur l'arête, à droite */
    const P = [
      [cx - W * 0.5, y1, 0],
      [x - W * 0.06, y, 2],
      [cx + W * 0.5, y2, 0],
      [cx - W * 0.47, y1 + e * (0.5 + s(11)), Z * 0.4],
      [x, y + e * (1 + 0.8 * s(12)), Z],
      [cx + W * 0.48, y2 + e * (0.4 + 0.7 * s(13)), Z * 0.3],
      [cx - W * (0.42 + 0.14 * s(14)) + d * m, y + H * (m + 0.12 * s(15)), Z * 0.25],
      [x + W * 0.16 * (s(16) - 0.5) + d * m, y + H * m, Z * (0.8 + 0.5 * s(17))],
      [cx + W * (0.4 + 0.14 * s(18)) + d * m, y + H * (m - 0.1 * s(19)), Z * 0.2],
      [cx - W * 0.4 + d, y + H * 0.92, 0],
      [x + d, y + H, Z * 0.3],
      [cx + W * 0.36 + d, y + H * 0.86, 0],
    ].map(plier);
    const face = (haut, ...q) => {
      const [a, u, v] = [P[q[0]], P[q[1]], P[q[2]]],
        [ux, uy, uz] = [u[0] - a[0], u[1] - a[1], u[2] - a[2]],
        [vx, vy, vz] = [v[0] - a[0], v[1] - a[1], v[2] - a[2]],
        N = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
        l = Math.sign(N[2]) * Math.hypot(...N) || 1;
      return {
        p: q.flatMap(k => [P[k][0], P[k][1]]),
        n: N.map(v => v / l),
        x: q.reduce((t, k) => t + P[k][0], 0) / q.length,
        y: q.reduce((t, k) => t + P[k][1], 0) / q.length,
        haut,
        large: !n,
      };
    };
    /* une pierre, tombée là : elle est posée sur la tablette, au bord ou contre la paroi */
    const caillou = q => {
      const c = s(50 + q) < 0.5 ? 0 : 1,
        u = 0.15 + 0.7 * s(54 + q),
        r = 3 + 6 * s(58 + q) ** 2,
        sol = k => entre(entre(P[c][k], P[c + 1][k], u), entre(P[3 + c][k], P[4 + c][k], u), 0.3 + 0.5 * s(62 + q)),
        [x, y] = [sol(0), sol(1)],
        f = 0.75 + 0.7 * s(66 + q),
        [g, d, a, t] = [x - r * f, x + r * f, x + r * (s(70 + q) - 0.5), y - r * (0.9 + 0.5 * s(74 + q))],
        pan = (haut, n, ...p) => ({ p, n, x, y, haut });
      return [
        pan(0, [-0.55, -0.1, 0.83], g, y, g + r * 0.25, t + r * 0.45, a, t + r * 0.42, a + r * 0.15, y + r * 0.2),
        pan(0, [0.7, 0.05, 0.71], a + r * 0.15, y + r * 0.2, a, t + r * 0.42, d - r * 0.2, t + r * 0.55, d, y),
        pan(
          1,
          [-0.1, -0.85, 0.5],
          g + r * 0.25,
          t + r * 0.45,
          a - r * 0.2,
          t,
          d - r * 0.35,
          t + r * 0.12,
          d - r * 0.2,
          t + r * 0.55,
          a,
          t + r * 0.42,
        ),
      ];
    };
    b = {
      y: Math.min(...P.map(p => p[1])),
      gauche: Math.min(...P.map(p => p[0])),
      droite: Math.max(...P.map(p => p[0])) + Z,
      bas: Math.max(...P.map(p => p[1])) + Z,
      faces: [
        face(0, 3, 4, 7, 6),
        face(0, 6, 7, 10, 9),
        face(0, 4, 5, 8, 7),
        face(0, 7, 8, 11, 10),
        face(1, 0, 1, 4, 3),
        face(1, 1, 2, 5, 4),
      ],
      ombre: [0, 1, 2, 5, 8, 11, 10, 9, 6, 3].flatMap(k => [P[k][0] + Z * 0.42, P[k][1] + Z * 0.5]),
      /* ses couches : des marches minces, qui font le tour de l'arête. En partie seulement, et jamais régulières. */
      couches: [0, 1, 2, 3].flatMap(q => {
        if (s(30 + q) > (n > 1 ? 0.35 : 0.8)) return [];
        const u = (q + 0.35 + 0.5 * s(34 + q)) / 4,
          de = (k, l, v) => [entre(P[k][0], P[l][0], v), entre(P[k][1], P[l][1], v)],
          sur = c => (u < 0.5 ? de(3 + c, 6 + c, u * 2) : de(6 + c, 9 + c, u * 2 - 1)),
          [a, b, c] = [sur(0), sur(1), sur(2)],
          f = s(38 + q) * 0.55,
          g = s(42 + q) * 0.6,
          ep = (0.9 + 2.1 * s(80 + q)) * (n ? 1 : 2.2),
          deb = [entre(a[0], b[0], f), entre(a[1], b[1], f)],
          fin = [entre(c[0], b[0], g), entre(c[1], b[1], g)];
        return [
          { clair: 1, p: [...deb, ...b, b[0], b[1] + ep, entre(deb[0], b[0], 0.3), entre(deb[1], b[1], 0.3) + ep * 0.8] },
          { clair: 0, p: [...b, ...fin, entre(fin[0], b[0], 0.35), entre(fin[1], b[1], 0.35) + ep, b[0], b[1] + ep * 1.4] },
        ];
      }),
      cailloux: n ? [0, 1, 2].flatMap(q => (s(46 + q) < 0.34 ? caillou(q) : [])) : [],
      /* une fente, sur la joue claire ou la joue sombre */
      fente:
        s(20) < 0.5
          ? (([a, b, q], u) => [
              entre(a[0], b[0], u),
              entre(a[1], b[1], u),
              entre(a[0], b[0], u) + W * 0.05 * (s(21) - 0.5) + 1.2,
              entre(a[1], b[1], u) + H * 0.2,
              entre(a[0], b[0], u) + W * 0.12 * (s(22) - 0.5),
              q[1] - H * 0.08,
              entre(a[0], b[0], u) + W * 0.05 * (s(21) - 0.5) - 0.9,
              entre(a[1], b[1], u) + H * 0.22,
            ])([P[3 + (s(23) < 0.5 ? 0 : 1)], P[4 + (s(23) < 0.5 ? 0 : 1)], P[7]], 0.3 + 0.4 * s(24))
          : null,
    };
  }
  blocs.set(cle, b);
  return b;
}

/* fin : combien de tailles on voit d'ici ; fort : de combien la lune y touche les couches */
export function falaise([x0, y0, x1, y1], fin, fort, peindre) {
  const { g } = T;
  const facette = (f, i, j) => {
    if (horsDeVue(f.p)) return;
    g.fillStyle = g.strokeStyle = peindre(f, i, j);
    g.lineWidth = 0.4;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(f.p[0], f.p[1]);
    for (let k = 2; k < f.p.length; k += 2) g.lineTo(f.p[k], f.p[k + 1]);
    g.closePath();
    g.fill();
    g.stroke();
  };
  for (let n = 0; n < fin; n++) {
    const { w, h } = TAILLES[n],
      L = [];
    for (let i = Math.floor((x0 - 40) / w) - 1; i <= (x1 + 40) / w + 1; i++)
      for (let j = Math.floor((y0 - 50) / h) - 3; j <= (y1 + 50) / h; j++) {
        const b = bloc(n, i, j);
        if (b && b.droite > x0 && b.gauche < x1 && b.bas > y0 && b.y < y1) L.push([b, i + n * 300, j]);
      }
    /* celui du dessous est devant : on voit sa tablette */
    L.sort((a, b) => a[0].y - b[0].y);
    for (const [b, i, j] of L) {
      poly('#0b0718', b.ombre, 0.2);
      b.faces.forEach((f, q) => facette(f, i * 6 + q, j));
      for (const c of b.couches) poly(c.clair ? '#cdb3cb' : '#0b0718', c.p, c.clair ? 0.13 * fort : 0.22);
      if (b.fente) poly('#0b0718', b.fente, 0.3);
    }
    if (fin > 2) for (const [b, i, j] of L) b.cailloux.forEach(f => facette(f, i * 6 + 4, j));
  }
}
