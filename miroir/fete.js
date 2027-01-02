/* ═════════════ LA FÊTE ═════════════
   De l'autre côté, la mer est encore là, et on y danse : les navires roulent en mesure, pavoisés ; des lampions montent ; les baleines font des boucles ; les poissons sautent ; et derrière les fenêtres, on valse.
   Tout se lit à partir de air, le temps de là-bas. C'est celui de la musique : il avance quand elle y est ; vu de chez les épaves, il recule, lentement (niveau.js). Alors tout, dans le reflet, revient en arrière. */
import { peindre as baleine } from '../greve/baleine.js';
import { T, borne, doux, eclat, entre, halo, hasard, lumiere, placer, poly, renverser, dans } from '../film/dessin.js';
import { BALEINES } from './plan.js';

const { abs, cos, sin, max, floor, PI } = Math,
  modulo = (a, n) => ((a % n) + n) % n;
/* la valse : ce que dure un temps, et où tombe le premier, dans le morceau */
export const PREMIER = 0.362;
const BATTUE = 60 / 144.85;
export const MESURE = 3 * BATTUE;
/* le premier temps de chaque mesure : 1 quand il tombe, puis il s'éteint */
export const frappe = air => (1 - modulo(air, MESURE) / MESURE) ** 3;

/* ── les navires ── chacun roule à son tour ; sa coque reste dans l'eau. demi : sa demi-longueur, à l'image */
export const bercer = (air, cle, X, Y, demi, f) => {
  const a = 0.034 * sin((2 * PI * air) / (4 * MESURE) + cle * 2.4);
  if (demi < 12) return f();
  dans([X - 1e4, -1e4, X + 1e4, -1e4, X + 1e4, Y, X - 1e4, Y], () =>
    placer(X, Y + abs(a) * demi, 1, a, () => placer(-X, -Y, 1, 0, f)),
  );
};
/* une guirlande de fanions, d'un point à l'autre : des triangles, par couleur ; ils battent à l'air. L : les points où elle est tenue ; pas : de l'un à l'autre, en mètres */
export const FANIONS = ['#ef8a5e', '#ffd684', '#e9e0d2', '#62b5b1', '#dc6b7f'];
export const guirlande = (L, air, pas = 1.3, creux = 0.1) => {
  const par = FANIONS.map(() => []);
  let n = 0;
  for (let i = 1; i < L.length; i++) {
    const [a, b] = [L[i - 1], L[i]],
      d = Math.hypot(...a.map((v, k) => b[k] - v)),
      m = max(2, Math.round(d / pas)),
      en = t => [entre(a[0], b[0], t), entre(a[1], b[1], t) - 4 * creux * d * t * (1 - t), entre(a[2], b[2], t)];
    for (let q = 0; q < m; q++) {
      const [p, r, bat] = [en((q + 0.12) / m), en((q + 0.88) / m), 0.24 * pas * sin(3 * air - 0.9 * n)];
      par[n++ % par.length].push([p, r, [(p[0] + r[0]) / 2 + bat, (p[1] + r[1]) / 2 - 1.05 * pas, (p[2] + r[2]) / 2]]);
    }
  }
  return par;
};

/* ── dans le ciel ── une clarté chaude à l'horizon, et des lampions qui montent */
export function lampions(oe, air, a, hz) {
  for (const [h, k] of [
    [34, 0.05],
    [20, 0.07],
    [9, 0.1],
  ])
    poly('#f0a878', [-10, hz - h, T.W + 10, hz - h * 0.86, T.W + 10, hz, -10, hz], a * k);
  const HAUT = 54;
  for (let i = 0; i < 46; i++) {
    const h = k => hasard(i, k + 60),
      z = 30 + 120 * h(1) ** 1.3,
      s = oe.S(z),
      large = (T.W * 1.25) / s,
      y = modulo(h(2) * HAUT + (0.8 + 0.7 * h(3)) * air, HAUT),
      x = modulo(h(4) * large + 1.1 * sin(0.5 * air + i) - oe.x, large) - large / 2,
      [X, Y] = [T.W / 2 + x * s, oe.Y(y, z)],
      q = (0.62 + 0.36 * h(5)) * s,
      la = a * doux(y, 0, 6) * (1 - doux(y, HAUT - 16, HAUT));
    if (la < 0.02) continue;
    lumiere(() => halo('#ffb060', X, Y, 5 * q, 0.34 * la, 4));
    poly(
      '#f2995a',
      [
        X - 0.6 * q,
        Y - 1.15 * q,
        X + 0.6 * q,
        Y - 1.15 * q,
        X + 0.9 * q,
        Y - 0.25 * q,
        X + 0.5 * q,
        Y + q,
        X - 0.5 * q,
        Y + q,
        X - 0.9 * q,
        Y - 0.25 * q,
      ],
      la,
    );
    poly(
      '#ffe2a0',
      [
        X - 0.42 * q,
        Y + 0.95 * q,
        X + 0.42 * q,
        Y + 0.95 * q,
        X + 0.58 * q,
        Y + 0.1 * q,
        X,
        Y - 0.5 * q,
        X - 0.58 * q,
        Y + 0.1 * q,
      ],
      la,
    );
  }
}
/* les baleines : elles ondulent, et les petits font des boucles */
const TOUR = 420; // ce qu'elles parcourent avant de revenir, en mètres
export function danserBaleines(oe, air) {
  for (const b of BALEINES) {
    const x = modulo(b.x + b.v * air - oe.x + TOUR / 2, TOUR) - TOUR / 2,
      s = oe.S(b.z),
      onde = (2 * PI * air) / (8 * MESURE) + b.x,
      /* une boucle, puis deux fois le temps de nager */
      boucle = b.petit ? 2 * PI * doux(modulo(air / (4 * MESURE) + b.x, 3), 0, 1) : 0,
      R = 8 * s,
      X = oe.X(oe.x + x, b.z) + R * sin(boucle),
      Y = oe.Y(b.y, b.z) + 1.6 * s * sin(onde) - R * (1 - cos(boucle));
    if (X < -90 || X > T.W + 90) continue;
    const bat = sin((2 * PI * air) / (2 * MESURE) + b.x);
    baleine(X, Y, b.taille, {
      a: b.a + 0.12 * cos(onde) - boucle,
      cambre: 0.3 + 0.16 * bat + (boucle ? 0.3 * sin(boucle / 2) : 0),
      bat: 0.5 * bat,
      robe: b.robe,
    });
  }
}
/* ── sur l'eau ── des poissons sautent, l'un après l'autre, en mesure. sous : on les voit dans l'eau */
const ECAILLES = ['#ffcf8a', '#f09a6a', '#a9dbe0', '#ffe6bc'],
  CASE = 21, // une bande tous les tant de mètres
  SAUT = 1.15; // le temps qu'un poisson passe en l'air
export function poissons(oe, air, a, sous) {
  for (let c = floor(oe.x / CASE) - 3; c <= oe.x / CASE + 3; c++) {
    const h = k => hasard(c, k + 90),
      z = 9 + 20 * h(1),
      s = oe.S(z),
      x0 = (c + 0.2 + 0.6 * h(2)) * CASE,
      sens = h(3) < 0.5 ? -1 : 1,
      t = modulo(air - floor(6 * h(4)) * MESURE, 6 * MESURE),
      Y0 = oe.Y(0, z);
    if (t > SAUT + 5 * BATTUE) continue;
    const bande = () => {
      for (let i = 0; i < 5; i++) {
        const k = (t - i * BATTUE) / SAUT;
        if (k < -0.06 || k > 1.1) continue;
        const X = oe.X(x0 + sens * (5 * (k - 0.5) + 0.5 * i), z),
          q = (0.56 + 0.14 * hasard(c, i)) * s;
        if (k < 0.1 || k > 0.94) eclat('#d9eef0', X, Y0, 1.5 * q, 0.35 * q, 0.6 * a);
        if (k <= 0 || k >= 1) continue;
        const Y = Y0 - 9.2 * k * (1 - k) * s * (0.85 + 0.3 * hasard(c, i + 7));
        placer(X, Y, q, Math.atan2(-9.2 * (1 - 2 * k), 5 * sens), () => {
          const f = 0.35 * sin(k * 20);
          poly(ECAILLES[i % 4], [1, 0, 0.45, -0.36, -0.35, -0.24, -0.7, 0, -0.35, 0.24, 0.45, 0.36], a);
          poly(ECAILLES[(i + 1) % 4], [-0.6, 0, -1.25, -0.42 + f, -1.02, f * 0.5, -1.25, 0.42 + f], a);
        });
      }
    };
    if (sous) renverser(Y0, bande);
    else bande();
  }
}
/* ── ceux qui dansent ── un couple, en cx : elle et lui tournent l'un autour de l'autre, d'un tour par mesure. Rend, pour chacun : elle (1) ou lui (0) ; en, sa place, de côté et en profondeur ; corps et tete, leurs contours */
const couple = (air, cle, cx, bas, taille) => {
  const tourne = (2 * PI * air) / MESURE + cle,
    saut = 0.05 * abs(sin((PI * air) / MESURE + cle));
  return [1, 0].map(elle => {
    const d = elle ? 0.21 : -0.21,
      u = cx + d * cos(tourne),
      H = bas + saut + taille * (elle ? 0.8 : 0.85),
      jupe = elle ? 0.33 + 0.05 * sin(tourne) : 0.15,
      ceinture = bas + 0.52 * taille;
    return {
      elle,
      en: [u, d * sin(tourne)],
      corps: [-1, 1].flatMap(c => {
        const cote = [
          [jupe, bas + saut],
          [0.11, ceinture],
          [0.17, H - 0.1],
          [0.06, H],
        ].map(([x, y]) => [u + c * x, y]);
        return c < 0 ? cote : cote.reverse();
      }),
      tete: [
        [-0.08, 0.02],
        [-0.12, 0.13],
        [-0.05, 0.25],
        [0.05, 0.25],
        [0.12, 0.13],
        [0.08, 0.02],
      ].map(([x, y]) => [u + x, H + y]),
    };
  });
};
/* derrière les fenêtres de la galerie, trois couples vont et viennent. Rend leurs ombres, telles qu'on les voit par une fenêtre : x, son milieu ; l, sa demi-largeur ; bas, haut */
export const valseurs = (air, x, l, bas, haut) =>
  [0, 1, 2]
    .flatMap(j => couple(air, j, 3 * sin((2 * PI * air) / (16 * MESURE) + j * 2.1), bas, haut - bas))
    .filter(q => abs(q.en[0] - x) < l + 0.3)
    .flatMap(q => [q.corps, q.tete])
    .map(L => L.map(([u, y]) => [borne(u, x - l, x + l), y]));
/* et au grand air. ou : pour chaque couple, [de côté, en profondeur] ; large : de combien il va et vient ; y : là où l'on danse. Rend [teinte, contours]…, dans les mesures du navire : eux, elles, puis les visages */
const ROBES = ['#dc6b7f', '#3f9c9a', '#e9b25c'],
  [HABIT, PEAU] = ['#3a3157', '#e3b092'];
const auGrandAir = (air, cle, ou, large, y) => {
  const par = new Map([HABIT, ...ROBES, PEAU].map(c => [c, []]));
  ou.forEach(([u, z], j) => {
    for (const { elle, en, corps, tete } of couple(
      air,
      cle + 2 * j,
      u + large * sin((2 * PI * air) / (8 * MESURE) + cle + 2 * j),
      y,
      1.75,
    )) {
      const la = L => L.map(([a, b]) => [a, b, en[1] + z]);
      par.get(elle ? ROBES[(j + cle) % 3] : HABIT).push(la(corps));
      par.get(PEAU).push(la(tete));
    }
  });
  return [...par].filter(q => q[1].length);
};
/* sur le pont d'un trois-mâts, entre ses mâts ; et sur celui de la poupe qu'elle traverse, derrière elle */
export const surLePont = (air, cle, y) =>
  auGrandAir(
    air,
    cle,
    [-5.1, -2.4, 2.5, 5].map(u => [u, -2.6]),
    0.9,
    y,
  );
export const surLaPoupe = (air, y) =>
  auGrandAir(
    air,
    0,
    [
      [0.9, 7.5],
      [-1, 5],
      [1.1, 2.6],
    ],
    0.5,
    y - 0.1,
  );
