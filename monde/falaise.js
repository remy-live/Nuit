/* ═════════════ LA FALAISE ═════════════ de près, la montagne est bâtie : de grandes dalles, dressées l'une devant l'autre, et des éclats dans leurs creux.
   Chaque bloc est un volume : une tablette où la lune se pose, une arête, une joue claire et une joue sombre ; il fait de l'ombre à ceux qui sont derrière. La paroi est calme : de grands pans, par endroits rompus en dalles plus petites.
   Longtemps, tout cela était sous la mer : elle a usé les angles. Seul le film montre encore la pierre vive.
   peindre(face, i, j) : la couleur d'une face. Elle dit où elle est (x, y), vers où elle regarde (n), et si c'est une tablette (haut). */
import { T, entre, gonfler, hasard, horsDeVue, poly } from '../film/dessin.js';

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
/* ses faces : les deux joues, de haut en bas, puis la tablette. Le premier nombre : est-elle tournée vers le ciel ? puis ses sommets */
const FACES = [
  [0, 3, 4, 7, 6],
  [0, 6, 7, 10, 9],
  [0, 4, 5, 8, 7],
  [0, 7, 8, 11, 10],
  [1, 0, 1, 4, 3],
  [1, 1, 2, 5, 4],
];
/* ── l'usure ── le contour d'un bloc, sommet après sommet ; chaque coin y est coupé en deux facettes : on reste dans la pierre taillée. Les faces qui se touchent là se le partagent, chacune la sienne : ni jour, ni recouvrement */
const TOUR = [0, 1, 2, 5, 8, 11, 10, 9, 6, 3];
const arrondis = (P, W) =>
  new Map(
    TOUR.map((k, q) => {
      const [avant, apres] = [TOUR.at(q - 1), TOUR[(q + 1) % TOUR.length]],
        v = P[k],
        vers = ([x, y]) => {
          const d = Math.hypot(x - v[0], y - v[1]) || 1,
            e = Math.min(0.3 * d, 0.13 * W) / d;
          return [entre(v[0], x, e), entre(v[1], y, e)];
        },
        [a, b] = [vers(P[avant]), vers(P[apres])],
        milieu = [0, 1].map(i => (a[i] + 2 * v[i] + b[i]) / 4);
      return [k, { avant, apres, arc: [a, milieu, b] }];
    }),
  );
/* le contour d'une face, ses coins usés. q : ses sommets */
const faceUsee = (q, P, ronds) =>
  q.flatMap((k, i) => {
    const coin = ronds.get(k);
    if (!coin) return [P[k][0], P[k][1]];
    const bout = (voisin, c = coin) => (voisin === c.avant ? 0 : voisin === c.apres ? 2 : 1),
      [de, a] = [bout(q.at(i - 1)), bout(q[(i + 1) % q.length])];
    return (de <= a ? coin.arc.slice(de, a + 1) : coin.arc.slice(a, de + 1).reverse()).flat();
  });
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
    const ronds = arrondis(P, W),
      porte = L => L.flatMap(([x, y]) => [x + Z * 0.42, y + Z * 0.5]),
      vives = FACES.map(([haut, ...q], rang) => ({ ...face(haut, ...q), rang }));
    /* le bord de la tablette, usé, est plus clair et plus épais ; il mord un peu sur les joues */
    const bord = [ronds.get(3).arc[1], P[4], ronds.get(5).arc[1]],
      mord = [
        [0, 0.04, 0.2],
        [0, 0.3, 0.9],
        [0, 0.66, 1.2],
        [1, 0, 1.3],
        [1, 0.35, 1],
        [1, 0.7, 0.8],
        [1, 0.96, 0.2],
      ].map(([c, u, k], q) => [
        entre(bord[c][0], bord[c + 1][0], u),
        entre(bord[c][1], bord[c + 1][1], u) + (0.7 + 0.013 * W) * k * (0.7 + 0.6 * s(90 + q)),
      ]),
      usure = { ...vives[4], p: [...bord, ...mord.reverse()].flatMap(([x, y]) => [x, y]) };
    /* ses couches : des marches minces, qui font le tour de l'arête. En partie seulement, et jamais régulières. retrait : de combien elles s'arrêtent avant le bord */
    const couches = retrait =>
      [0, 1, 2, 3].flatMap(q => {
        if (s(30 + q) > (n > 1 ? 0.35 : 0.8)) return [];
        const u = (q + 0.35 + 0.5 * s(34 + q)) / 4,
          de = (k, l, v) => [entre(P[k][0], P[l][0], v), entre(P[k][1], P[l][1], v)],
          sur = c => (u < 0.5 ? de(3 + c, 6 + c, u * 2) : de(6 + c, 9 + c, u * 2 - 1)),
          [a, b, c] = [sur(0), sur(1), sur(2)],
          f = Math.max(retrait, s(38 + q) * 0.55),
          g = Math.max(retrait, s(42 + q) * 0.6),
          ep = (0.9 + 2.1 * s(80 + q)) * (n ? 1 : 2.2),
          deb = [entre(a[0], b[0], f), entre(a[1], b[1], f)],
          fin = [entre(c[0], b[0], g), entre(c[1], b[1], g)];
        return [
          { clair: 1, p: [...deb, ...b, b[0], b[1] + ep, entre(deb[0], b[0], 0.3), entre(deb[1], b[1], 0.3) + ep * 0.8] },
          { clair: 0, p: [...b, ...fin, entre(fin[0], b[0], 0.35), entre(fin[1], b[1], 0.35) + ep, b[0], b[1] + ep * 1.4] },
        ];
      });
    b = {
      y: Math.min(...P.map(p => p[1])),
      gauche: Math.min(...P.map(p => p[0])),
      droite: Math.max(...P.map(p => p[0])) + Z,
      bas: Math.max(...P.map(p => p[1])) + Z,
      vives: { faces: vives, couches: couches(0), ombre: porte(TOUR.map(k => P[k])) },
      usees: {
        faces: [...vives.map((f, q) => ({ ...f, p: faceUsee(FACES[q].slice(1), P, ronds) })), usure],
        couches: couches(0.08),
        ombre: porte(TOUR.flatMap(k => ronds.get(k).arc)),
      },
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

/* fin : combien de tailles on voit d'ici ; fort : de combien la lune y touche les couches ; vive : la pierre du film, que rien n'a usée */
export function falaise([x0, y0, x1, y1], fin, fort, peindre, vive = 0) {
  const { g } = T;
  const facette = (f, i, j) => {
    if (horsDeVue(f.p)) return;
    const p = (f.bords ??= gonfler(f.p, 0.2));
    g.fillStyle = peindre(f, i, j);
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]);
    g.closePath();
    g.fill();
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
      const { faces, couches, ombre } = vive ? b.vives : b.usees;
      poly('#0b0718', ombre, 0.2);
      for (const f of faces) facette(f, i * 6 + f.rang, j);
      for (const c of couches) poly(c.clair ? '#cdb3cb' : '#0b0718', c.p, c.clair ? 0.13 * fort : 0.22);
      if (b.fente) poly('#0b0718', b.fente, 0.3);
    }
  }
}
