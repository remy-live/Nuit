/* ═════════════ LES OBJETS DU PHARE ═════════════ les mêmes partout où on les voit. */
import { T, TAU, borne, gonfler, halo, hasard, lumiere, melange, placer, poly, polys, rect, retourner, trait } from './dessin.js';
import { MODELE } from './doriane.js';
export const poser = (x, y, s, r, f, sens = 1) =>
  placer(x, y, 1, 0, () => (sens < 0 ? retourner(() => placer(0, 0, s, r, f)) : placer(0, 0, s, r, f)));
/* un anneau : c est une couleur, ou une fonction de l'angle */
export const anneau = (c, x, y, r0, r1, n = 40, o = 0, ky = 1, a = 1) => {
  for (let i = 0; i < n; i++) {
    const u = (i / n) * TAU + o,
      v = ((i + 1.06) / n) * TAU + o;
    poly(
      typeof c === 'function' ? c((u + v) / 2) : c,
      [
        x + Math.cos(u) * r0,
        y + Math.sin(u) * r0 * ky,
        x + Math.cos(v) * r0,
        y + Math.sin(v) * r0 * ky,
        x + Math.cos(v) * r1,
        y + Math.sin(v) * r1 * ky,
        x + Math.cos(u) * r1,
        y + Math.sin(u) * r1 * ky,
      ],
      a,
    );
  }
};
export const tresse = (...a) => MODELE.tresse(T.g, ...a);
export const lanterne = (x, y, s = 1, feu = 0) =>
  poser(x, y, s, 0, () => {
    const N = '#160c24';
    if (feu) lumiere(() => halo('#ffb454', 0, -6, 34, 0.7 * feu, 6));
    poly(N, [-4.4, 0, 4.4, 0, 3.8, -2.4, -3.8, -2.4]);
    poly(melange('#54607c', '#ffcf4a', feu), [-3.4, -2.4, 3.4, -2.4, 3, -9.4, -3, -9.4]);
    poly(melange('#7485a3', '#ffe9a6', feu), [-3.4, -2.4, -1, -2.4, -0.8, -9.4, -3, -9.4]);
    for (const u of [-3.4, 0, 3.4]) trait(N, u, -2, 0.4, u * 0.9, -9.6, 0.4);
    poly(N, [-4, -9.2, 4, -9.2, 2.4, -12, -2.4, -12]);
    poly(N, [-1.2, -12, 1.2, -12, 1.2, -13.4, -1.2, -13.4]);
    poly(N, [-3, -13, -2.3, -13, -1.6, -17, 1.6, -17, 2.3, -13, 3, -13, 2, -18, -2, -18]);
  });
/* le poêle. braise : ce qu'il lui reste de feu */
export const poele = (x, y, s, [a, b, c], t, o = {}) =>
  poser(x, y, s, 0, () => {
    const f = o.braise ?? 1,
      d = u => Math.sin(t * (5.1 + u) + u * 9) * 0.7 + Math.sin(t * (8.7 - u) + u) * 0.4;
    poly(a, [-15, 0, -12, 0, -11, -5, -14, -5]);
    poly(a, [15, 0, 12, 0, 11, -5, 14, -5]);
    poly(b, [-15, -4, 15, -4, 16, -8, 14, -32, -14, -32, -16, -8]);
    poly(a, [-15, -4, -6, -4, -7, -32, -14, -32, -16, -8]);
    poly(c, [9, -4, 15, -4, 16, -8, 14, -32, 9.5, -32]);
    poly(a, [-17, -32, 17, -32, 15, -36, -15, -36]);
    poly(c, [-17, -32, 17, -32, 17, -33.2, -17, -33.2]);
    poly('#0d0716', [-9, -9, 9, -9, 8.4, -25, -8.4, -25]);
    poly(melange('#1a0d18', '#c3412b', f), [-7.6, -10, 7.6, -10, 7, -23, -7, -23]);
    poly(
      '#ff7a3d',
      [
        -6.6,
        -10,
        6.8,
        -10,
        5 + d(1) * 0.4,
        -15,
        3,
        -13,
        1 + d(2) * 0.8,
        -20 + d(3),
        -2,
        -14,
        -4.4 + d(4) * 0.5,
        -17 + d(5) * 0.8,
      ],
      f,
    );
    poly('#ffd24a', [-4, -10, 4.4, -10, 3, -12.6, 1.2, -11.6, d(6) * 0.6, -16 + d(7) * 0.8, -2, -12], f);
    for (const u of [-4.5, 0, 4.5]) trait('#0d0716', u, -9, 0.5, u * 0.95, -25, 0.5);
    trait(c, 10.4, -19, 0.7, 12.8, -19, 0.7);
    if (o.tuyau) {
      rect(b, -4, o.tuyau, 8, -36 - o.tuyau);
      rect(a, -4, o.tuyau, 2.8, -36 - o.tuyau);
      rect(a, -5, -44, 10, 2);
    }
    poly(c, [2, -36, 12, -36, 13, -40, 10, -44, 4, -44, 1, -40]);
    poly(b, [2, -36, 6, -36, 6, -44, 4, -44, 1, -40]);
    trait(b, 12, -40, 0.9, 16, -43.4, 0.6);
    trait(b, 4, -44, 0.5, 7, -48, 0.5);
    trait(b, 7, -48, 0.5, 10, -44, 0.5);
  });
export const cire = (x, y, s = 1, balance = 0) =>
  poser(x, y, s, balance, () => {
    trait('#130a1e', 0, -3, 0.8, 0, 1, 0.8);
    poly('#ffcf3f', [-5, 1, 5, 1, 8, 8, 9.5, 36, 3, 38.5, -4, 37, -10, 38, -8, 8]);
    poly('#c98e1f', [-5, 1, -1, 1, -2, 38, -4, 37, -10, 38, -8, 8]);
    poly('#c98e1f', [5.4, 9, 7, 9, 8.4, 28, 6.4, 28]);
    poly('#ffcf3f', [-9.5, -1, 9.5, -1, 6, -4, 4.4, -9, -4, -9.4, -6, -4]);
    poly('#c98e1f', [-9.5, -1, -2, -1, -2.4, -9.3, -4, -9.4, -6, -4]);
  });
export const bottes = (x, y, s = 1) =>
  poser(x, y, s, 0, () => {
    for (const u of [0, 7.4]) {
      poly('#1c1230', [u - 2.6, 0, u + 5.6, 0, u + 5.4, -2, u + 1.8, -3.4, u + 1.7, -12, u - 2.6, -12]);
      poly('#4b3a63', [u - 2.6, -10.2, u + 1.7, -10.2, u + 1.7, -12, u - 2.6, -12]);
    }
  });
/* une échelle : un barreau tous les 13, l'écart de ses mains quand elle grimpe */
export const echelle = (x0, x1, y0, y1, c, cs, pas = 13) => {
  for (let y = y1 - pas; y > y0 + 2; y -= pas) {
    rect(cs, x0, y + 0.9, x1 - x0, 0.8);
    rect(c, x0, y, x1 - x0, 1.3);
  }
  for (const x of [x0, x1]) {
    rect(c, x - 1.3, y0, 2.6, y1 - y0);
    rect(cs, x - 1.3, y0, 1, y1 - y0);
  }
};
/* un poisson : une ombre dans l'eau. Son dos prend la lumière d'en haut, son ventre celle du sable ; il nage de la queue. nuit : de 0 à 1 */
export const poisson = (x, y, s, sens, t, nuit = 0) =>
  poser(
    x,
    y,
    s,
    0,
    () => {
      const q = Math.sin(t * 5 + x * 0.2) * 1.8,
        P = (c, p) => poly(melange(c, '#0a2038', nuit * 0.6), p);
      P('#1c4256', [-9.5, q * 0.3, -5, -3.2, 1, -4.4, 6.4, -3, 10.4, 0.4, 6, 2.8, 0, 3.6, -5.4, 2.2]);
      P('#8db5b4', [-9.5, q * 0.3, -5, -3.2, 1, -4.4, 6.4, -3, 10.4, 0.4, 4.6, -1.2, -2, -1.6]);
      P('#3a6c7a', [-9.5, q * 0.3, -2, -1.6, 4.6, -1.2, 10.4, 0.4, 5, 1, -2, 1]);
      P('#28566a', [-8.6, q * 0.3, -14.4, -4.6 + q, -12.4, q * 0.7, -14, 4 + q]);
      P('#1c4256', [-3, -3.8, 1.6, -7.2, 2.6, -4.2]);
      P('#1c4256', [0.6, 3, -2.4, 6, -2.6, 3.2]);
      P('#0b2c40', [6.4, -1.4, 7.8, -1.2, 7.6, -0.1, 6.3, -0.3]);
    },
    sens,
  );

/* une étoffe : un filet de facettes posé entre deux lignes, haut(u) et bas(u), u de 0 à 1. relief(u, v) dit ce qui bombe vers nous ; chaque facette prend le ton de sa pente.
   tons : du plus sombre au plus clair. Les nœuds ne sont pas alignés : c'est du tissu, pas du carrelage. */
export const etoffe = ({ x0, x1, haut, bas, relief, cols, rangs, tons, grain = 0.3, cle = 1, soleil = [-0.3, -0.78, 0.55] }) => {
  const N = [],
    dx = (x1 - x0) / cols;
  for (let j = 0; j <= rangs; j++)
    for (let i = 0; i <= cols; i++) {
      const bordX = i === 0 || i === cols,
        bordY = j === 0 || j === rangs,
        u = (i + (bordX ? 0 : (hasard(i, j + cle * 17) - 0.5) * 2 * grain)) / cols,
        v = (j + (bordY ? 0 : (hasard(i, j + cle * 31) - 0.5) * 2 * grain)) / rangs,
        a = haut(u),
        b = bas(u);
      N.push([x0 + u * dx * cols, a + (b - a) * v, relief(u, v)]);
    }
  /* un même ton, une même couche de couleur : le filet est à plat, ses facettes ne se couvrent pas */
  const pareilles = tons.map(() => []);
  const facette = (p, q, r) => {
    const ax = q[0] - p[0],
      ay = q[1] - p[1],
      az = q[2] - p[2],
      bx = r[0] - p[0],
      by = r[1] - p[1],
      bz = r[2] - p[2];
    let n = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    if (n[2] < 0) n = n.map(c => -c);
    const l = Math.hypot(...n) || 1,
      k = borne((n[0] * soleil[0] + n[1] * soleil[1] + n[2] * soleil[2]) / l, 0, 1);
    /* un cheveu de plus, pour qu'on ne voie pas le jour entre deux facettes */
    pareilles[Math.min(tons.length - 1, Math.floor(k * tons.length))].push(gonfler([p[0], p[1], q[0], q[1], r[0], r[1]], 0.1));
  };
  const w = cols + 1;
  for (let j = 0; j < rangs; j++)
    for (let i = 0; i < cols; i++) {
      const a = N[j * w + i],
        b = N[j * w + i + 1],
        c = N[j * w + w + i],
        d = N[j * w + w + i + 1];
      if (hasard(i, j + cle * 7) < 0.5) {
        facette(a, b, d);
        facette(a, d, c);
      } else {
        facette(a, b, c);
        facette(b, d, c);
      }
    }
  tons.forEach((c, i) => polys(c, pareilles[i]));
};
/* une ligne douce qui passe par des points [x, y] */
export const ligne = L => x => {
  let i = 1;
  while (i < L.length - 1 && L[i][0] < x) i++;
  const [a, b] = [L[i - 1], L[i]],
    z = L[i - 2] || a,
    y = L[i + 1] || b,
    k = borne((x - a[0]) / (b[0] - a[0]), 0, 1),
    d = b[0] - a[0],
    m = ((b[1] - z[1]) / (b[0] - z[0] || 1)) * d,
    n = ((y[1] - a[1]) / (y[0] - a[0] || 1)) * d,
    k2 = k * k,
    k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a[1] + (k3 - 2 * k2 + k) * m + (3 * k2 - 2 * k3) * b[1] + (k3 - k2) * n;
};
