/* ═════════════ LE DESSIN DES CORPS ═════════════ le squelette donne la pose ; ici, seulement des polygones. */
const HEX = s =>
    s.split(' ').map(
      h =>
        '#' +
        h
          .split('')
          .map(c => c + c)
          .join(''),
    ),
  PAL = HEX('012 124 247 235 357 9a9 a71 a43 122 455 9a7 579 9bd eef fd4 f75'),
  ORIC = HEX('b87 754 246 47a 247 99a 943 334 eb9 b76 37a 6ad 37a fff e54 556');
let G = null;
/* la lumière de la scène, quand il y en a une : elle passe sur toutes les couleurs */
let TEINTE = null;
const coul = c => {
  const k = typeof c === 'string' ? c : c > 31 ? ORIC[c - 32] : PAL[c];
  return TEINTE ? TEINTE(k) : k;
};
let RONDE = 0; /* pendant qu'on la dessine, la glissière « taille » casse ses angles */
const poly = (c, p, a = 1) => {
  if (RONDE && TAILLE > 0.04) p = arrondir(p);
  if (a < 1) G.globalAlpha = a;
  G.fillStyle = coul(c);
  G.beginPath();
  G.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) G.lineTo(p[i], p[i + 1]);
  G.closePath();
  G.fill();
  if (a < 1) G.globalAlpha = 1;
};
const at = (x, y, s, r, fn, f = 1) => {
    G.save();
    G.translate(x, y);
    if (f < 0) G.scale(-1, 1);
    if (r) G.rotate(r);
    if (s !== 1) G.scale(s, s);
    fn();
    G.restore();
  },
  rect = (c, x, y, w, h) => poly(c, [x, y, x + w, y, x + w, y + h, x, y + h]);
const disc = (c, x, y, rx, ry = rx, n = 8, o = 0.3) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + o;
    p.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry);
  }
  poly(c, p);
};
function limb(c, x, y, w, u, v, z) {
  let a = u - x,
    b = v - y;
  const d = Math.hypot(a, b) || 1;
  a /= d;
  b /= d;
  poly(c, [
    x - b * w,
    y + a * w,
    x - a * w * 0.7,
    y - b * w * 0.7,
    x + b * w,
    y - a * w,
    u + b * z,
    v - a * z,
    u + a * z * 0.7,
    v + b * z * 0.7,
    u - b * z,
    v + a * z,
  ]);
}
/* son pantalon de toile bleue : la jambe, et le pli qui prend la lumière */
const TOILE = ['#2a3860', '#43588e'];
/* LA NATTE ── trois mèches qui passent l'une sur l'autre, autour d'un tuyau un peu aplati. Une maille vient de l'envers, fait le tour du bord et descend jusqu'au milieu de la face. De dos, on voit des chevrons ; de côté, des mèches couchées, l'une sur l'autre. La même natte sert au jeu, au film et au portrait (coiffures.js).
   Autour d'elle, on compte en demi-tours : 0, le milieu de sa face ; 1, celui de l'envers. Une maille dépasse un peu le milieu : elle passe sur la précédente. */
const NATTE = {
  large: 1.15,
  epaisse: 0.82,
  debut: -0.2,
  /* à quelle hauteur est la maille, à cet endroit du tour ; sa demi-épaisseur, de la pointe (0) à l'autre (1) */
  milieu: a => 0.12 + (0.5 - a) * 1.24,
  demi: t => 0.62 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2 * 0.9)),
};
/* le long d'un chemin, de la largeur e0 à la largeur e1, en n tours. tour : de quel côté on la voit (0 : sa face, π/2 : son flanc).
   Le chemin va jusqu'au bout des cheveux : la pointe, sous le lien, est comprise dedans. En haut, elle ne commence pas d'un coup : les cheveux de la nuque se resserrent en une mèche lisse, et les brins en sortent. nuque : de combien cette mèche remonte sous les cheveux. */
function tresse(chemin, e0, e1, n, lit = 1, lien = lit ? '#e8623f' : '#8a3b30', { nuque = 2.4, tour = 0 } = {}) {
  const L = [0];
  for (let i = 1; i < chemin.length; i++)
    L.push(L[i - 1] + Math.hypot(chemin[i][0] - chemin[i - 1][0], chemin[i][1] - chemin[i - 1][1]));
  const POINTE = 2.3,
    l = (L[L.length - 1] * n) / (n + POINTE),
    pas = l / n,
    ct = Math.cos(tour),
    st = Math.sin(tour),
    /* vue d'ici, sa demi-largeur, et le milieu de ce qu'on en voit */
    W = Math.hypot(NATTE.large * ct, NATTE.epaisse * st),
    vu = -Math.atan2(NATTE.large * st, NATTE.epaisse * ct),
    /* un point de la natte : u le long, v en travers (-1 à 1), d un peu plus bas */
    P = (u, v, d = 0) => {
      const m = u * l;
      let i = 1;
      while (i < L.length - 1 && L[i] < m) i++;
      const [p, q] = [chemin[i - 1], chemin[i]],
        k = (m - L[i - 1]) / (L[i] - L[i - 1] || 1),
        h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        x = (q[0] - p[0]) / h,
        y = (q[1] - p[1]) / h,
        e = lp(e0, e1, u) * lp(0.6, 1, cl(u * 4, 0, 1)) * v;
      return [lp(p[0], q[0], k) - y * e + x * d * pas, lp(p[1], q[1], k) + x * e + y * d * pas];
    },
    /* la maille du côté c, entre a0 et a1, telle qu'on la voit : une feuille, pointue aux deux bouts. k : son épaisseur ; g : de combien elle déborde */
    maille = (u, c, a0, a1, k, g) => {
      const ou = a => Math.sin(c * a * Math.PI) * NATTE.large * ct + Math.cos(c * a * Math.PI) * NATTE.epaisse * st,
        sens = Math.sign(ou(a1) - ou(a0)) * g,
        haut = [],
        bas = [];
      for (const t of [0.14, 0.42, 0.72, 0.94]) {
        const a = lp(a0, a1, t),
          h = NATTE.demi(t) * k;
        haut.push(...P(u, ou(a) + sens * (2 * t - 1), NATTE.milieu(a) - h));
        bas.unshift(...P(u, ou(a) + sens * (2 * t - 1), NATTE.milieu(a) + h));
      }
      return [...P(u, ou(a0) - sens, NATTE.milieu(a0)), ...haut, ...P(u, ou(a1) + sens, NATTE.milieu(a1)), ...bas];
    },
    [clair, sombre] = lit ? ['#2f2a55', '#211a40'] : ['#141a38', '#0f1530'],
    corps = [];
  for (const s of [-1, 1])
    for (let i = 0; i <= 6; i++) {
      const u = (s < 0 ? i : 6 - i) / 6;
      corps.push(...P(u, s * W * 0.92));
    }
  poly(0, corps);
  for (let i = 0; i < n * 2; i++) {
    const u = i / (n * 2),
      c = i % 2 ? 1 : -1,
      /* ce qu'on en voit, d'ici */
      [x, y] = [vu - Math.PI / 2, vu + Math.PI / 2].map(b => (c * b) / Math.PI).sort((p, q) => p - q);
    for (const k of [0, 2, -2]) {
      const p = Math.max(NATTE.debut, x + k),
        q = Math.min(1, y + k);
      if (q - p < 0.24) continue;
      poly(0, maille(u, c, p, q, 1.1, 0.15));
      poly(c < 0 ? clair : sombre, maille(u, c, p, q, 0.66, -0.1));
    }
  }
  /* la mèche de la nuque : elle sort des cheveux, et passe sur le premier croisement */
  const N = -nuque / l;
  poly(0, [
    ...P(N, -W * 0.7),
    ...P(N, W * 0.7),
    ...P(N * 0.4, W * 1.25),
    ...P(0.06, W * 1.2),
    ...P(0.17, W * 0.5),
    ...P(0.21, -W * 0.1),
    ...P(0.12, -W * 0.9),
    ...P(0.02, -W * 1.25),
    ...P(N * 0.5, -W * 1.2),
  ]);
  poly(
    clair,
    [...P(N * 0.5, -W * 0.5), ...P(0.02, -W * 0.1), ...P(0.13, W * 0.06), ...P(0.09, -W * 0.5), ...P(0.01, -W * 0.8)],
    0.7,
  );
  poly(0, [...P(1, -0.95), ...P(1, 0.95), ...P(1, 0.5, 1.5), ...P(1, -0.1, POINTE), ...P(1, -0.6, 1.4)]);
  poly(lien, [...P(1, -1.05, -0.2), ...P(1, 1.05, -0.2), ...P(1, 1, 0.25), ...P(1, -1, 0.25)]);
}
/* du col à la tête */ const COU = 10.7;
/* sous le ciré, la chemise et les bretelles : clair, sombre, col et poignets, bretelle claire, bretelle sombre */
const chemise = lit =>
  lit ? ['#4488aa', '#2f6688', '#9cc7d3', '#e8623f', '#c24a34'] : ['#214a66', '#17364f', '#4a6f7c', '#8a3b30', '#6a2b28'];
/* les cheveux détachés : une seule masse, de la nuque a au bas du dos c, taillée en deux pointes */
function cheveuxLibres(a, b, c, lit, l = 1) {
  const n = (p, q) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [(q[1] - p[1]) / d, (p[0] - q[0]) / d, (q[0] - p[0]) / d, (q[1] - p[1]) / d];
    },
    [ux, uy, vx, vy] = n(a, b),
    [wx, wy, tx, ty] = n(b, c),
    A = (k, z) => [a[0] + ux * k * l + vx * z, a[1] + uy * k * l + vy * z],
    B1 = (k, z) => [b[0] + wx * k * l + tx * z, b[1] + wy * k * l + ty * z],
    C = (k, z) => [c[0] + wx * k * l + tx * z, c[1] + wy * k * l + ty * z];
  /* ils ont du corps : larges à la nuque, serrés, larges encore */
  poly(0, [
    ...A(-3.6, -8),
    ...A(4.4, -6),
    ...A(5.8, 0),
    ...B1(4.6, -3.5),
    ...B1(5.6, 2),
    ...C(3.4, -1),
    ...C(2, 4),
    ...C(0.4, -0.5),
    ...C(-2.2, 2.2),
    ...C(-3.4, -3),
    ...B1(-4.8, 1.5),
    ...B1(-3.6, -3),
    ...A(-4.6, 0),
  ]);
  /* deux rubans de lumière, qui suivent la vague */
  poly(lit ? '#2a3452' : '#0c1d36', [
    ...A(0.4, -4),
    ...A(3.6, -2),
    ...B1(3, -3),
    ...B1(3.6, 2),
    ...C(1.4, -1),
    ...B1(1, 1),
    ...B1(0.4, -4),
  ]);
  poly(lit ? '#1f2842' : '#09182d', [
    ...A(-2.6, -1),
    ...A(-0.8, 0),
    ...B1(-0.6, -1),
    ...B1(-1.6, 4),
    ...C(-1.8, 0),
    ...B1(-3.2, 2),
    ...B1(-2, -2),
  ]);
}
/* tout le corps. o : hx hy bassin, ln buste, na tête, A Q pieds, m1 m2 mains, pan vent dans le ciré, lit éclairée */
/* son écharpe, autour du cou, à l'origine ; k : de combien elle est large, 1 de profil */
function echarpeAuCou(clair, sombre, k = 1) {
  const X = L => L.map((v, i) => (i % 2 ? v : v * k));
  poly(
    clair,
    X([-5, -4.4, -2, -3.8, 1.4, -3.9, 3.6, -4.4, 5.3, -2.2, 5.8, 0.4, 4.6, 2.4, 1.4, 3.6, -2.4, 3, -5.6, 1.8, -6, -1.6]),
  );
  poly(sombre, X([-5.7, -1.4, -2.6, -0.5, 1, 0.3, 5.5, -0.9, 5.8, 0.4, 4.6, 2.4, 1.4, 3.6, -2.4, 3, -5.6, 1.8]));
  poly(clair, X([-5.7, 0, -2.4, 1.1, 1.2, 1.7, 5.4, 0.9, 4.9, 1.8, 1.4, 2.7, -2.4, 2.1, -5.6, 1]), 0.75);
  poly(sombre, X([-4.9, -4.2, -2, -3.6, 1.4, -3.7, 3.6, -4.2, 3.5, -3.6, 1.4, -3, -2.1, -3, -4.9, -3.5]), 0.7);
}
function corps(o) {
  const {
    hx,
    hy,
    ln,
    na,
    A,
    Q,
    m1,
    m2,
    pan = 0,
    t = 0,
    lit = 1,
    chap = 1,
    echarpe = 1,
    sac = 0,
    objet = null,
    peur = 0,
    ferme = 0,
    ouvert = 0,
    mouille = 0,
    ro = 0,
    cire = 1,
    souffle = 0,
    jambes = 1,
    avecTete = 1,
  } = o;
  const CHEMISE = chemise(lit),
    J = cire ? (lit ? 14 : 6) : CHEMISE[0],
    j = cire ? (lit ? 6 : 0) : CHEMISE[1],
    SK = lit ? 40 : 32,
    s2 = lit ? 41 : 33,
    PA = lit ? TOILE[0] : 1,
    CO = lit ? 15 : 7,
    B = 0,
    cL = Math.cos(ln),
    sL = Math.sin(ln),
    pt = (u, w) => [hx + cL * u + sL * w, hy + sL * u - cL * w],
    E = pt(0, 17.5),
    n = ln * 0.55 + na,
    H = [E[0] + Math.sin(n) * COU - 0.5, E[1] - Math.cos(n) * COU],
    hA = ro * 1.3,
    gA = o.gA || ik(hx + hA + 0.4, hy, A[0], A[1], CUISSE, TIBIA, -1),
    gB = o.gB || ik(hx - hA - 0.4, hy, Q[0], Q[1], CUISSE, TIBIA, -1);
  const jambe = (g, f, h, c, c2) => {
    limb(c, hx + h, hy, 4.1, g[0], g[1], 3.1);
    limb(c, g[0], g[1], 3.1, g[2], g[3], 2.2);
    if (c2 != null) {
      limb(c2, hx + h + 1.4, hy, 1.3, g[0] + 1.2, g[1], 1.1);
      limb(c2, g[0] + 1.1, g[1] + 1, 1, g[2] + 0.8, g[3], 0.7);
    }
    at(g[2], g[3], 1, f[2], () => {
      poly(B, [-3.2, -5.5, 2.6, -5.5, 3, -0.2, 6.8, 1, 8, 2.6, 8, 4, -3.7, 4, -4, 1.8]);
      poly(c2 != null ? 1 : 0, [-3.3, -6, 2.8, -6, 2.9, -4.2, -3.4, -4.2]);
      if (c2 != null) poly(1, [3, -0.2, 6.8, 1, 8, 2.6, 4, 1.4]);
      poly(2, [-3.7, 3.2, 8, 3.2, 8, 4, -3.7, 4]);
    });
  };
  const bras = (k, M, c, c2, ge) => {
    /* le bras tient à l'épaule ; quand la main monte, l'épaule monte avec elle */
    const leve = ge ? 0 : cl((pt(0, 14)[1] - M[1]) / 14, 0, 1),
      S0 = pt(k * 1.2 + ro * k * 0.9 - leve * 0.4, 15.3 + leve * 1.5),
      g = ge || ik(S0[0], S0[1], M[0], M[1], 9.6, 9.4, 1),
      e = [g[0], g[1]],
      f = [g[2], g[3]];
    limb(c2, S0[0], S0[1], 3.5, e[0], e[1], 3.1);
    limb(c2, e[0], e[1], 3.1, lp(e[0], f[0], 0.86), lp(e[1], f[1], 0.86), 2.9);
    if (c !== c2) {
      limb(c, S0[0] + 0.8, S0[1] - 0.3, 2.7, e[0] + 0.6, e[1], 2.3);
      limb(c, e[0] + 0.5, e[1] - 0.2, 2.3, lp(e[0], f[0], 0.86) + 0.4, lp(e[1], f[1], 0.86) - 0.3, 2);
    }
    if (!cire) limb(CHEMISE[2], lp(e[0], f[0], 0.72), lp(e[1], f[1], 0.72), 3.1, lp(e[0], f[0], 0.92), lp(e[1], f[1], 0.92), 3);
    const P0 = c2 === c ? s2 : SK,
      d = Math.atan2(f[1] - e[1], f[0] - e[0]);
    poly(P0, [
      f[0] - 2,
      f[1] - 1.6,
      f[0] + 0.6,
      f[1] - 2.2,
      f[0] + 2.2,
      f[1] - 0.6,
      f[0] + 1.7,
      f[1] + 1.7,
      f[0] - 0.6,
      f[1] + 2.2,
      f[0] - 2.2,
      f[1] + 0.8,
    ]);
    limb(P0, f[0], f[1], 1.3, f[0] + Math.cos(d + 0.3) * 2.6, f[1] + Math.sin(d + 0.3) * 2.6, 0.9);
    return f;
  };
  function manteau() {
    // le ciré : le bas suit les genoux ; pan = ce que l'air en fait
    const av = Math.max(gA[0], gB[0]),
      ar = Math.min(gA[0], gB[0]),
      yb = Math.min(Math.max(hy + 9, (gA[1] + gB[1]) / 2 + 1.5), hy + 13.5),
      w0 = Math.sin(t * 6) * (0.5 + Math.abs(pan) * 0.12);
    /* debout, le ciré pend ; par terre, il est couché le long des cuisses */
    const D = o.couche
        ? cuisse(11, 5)
        : [lp(hx - 7.5, ar - 4, 0.62) + pan * 0.9 - w0, yb - Math.abs(Math.min(0, pan)) * 0.55 - Math.max(0, -pan) * 0.1],
      F = o.couche ? cuisse(11, -5) : [lp(hx + 6.5, av + 4, 0.62) + Math.max(0, pan) * 0.8, yb + 0.3 - Math.max(0, pan) * 0.4],
      M = o.couche ? cuisse(12.5, 0) : [(ar + av) / 2 - 0.5 + pan * 0.3, yb + 1.6];
    if (ouvert) {
      const a = pt(-3, 15),
        z = m2,
        y = m1;
      poly(j, [...a, z[0] + 1, z[1] + 1, z[0] - 3 + pan * 0.3, z[1] + 15, D[0] - 3, D[1] - 2, hx - 3, hy + 4]);
      poly(J, [...pt(3, 15), y[0] - 1, y[1] + 1, y[0] + 1, y[1] + 14, F[0] + 3, F[1] - 1, hx + 3, hy + 4]);
      poly(j, [y[0] - 1, y[1] + 1, y[0] + 1, y[1] + 14, y[0] - 3, y[1] + 13, y[0] - 4, y[1] + 2]);
    }
    poly(J, [
      ...pt(-5.5, 17.8),
      ...pt(4.6, 17.6),
      ...pt(6.3, 11),
      ...pt(5.3, 2),
      ...(o.couche ? cuisse(3, -5.5) : [hx + 6.2 + ln * 3, hy + 4]),
      ...F,
      ...M,
      ...D,
      ...(o.couche ? cuisse(3, 5.5) : [hx - 7, hy + 3]),
      ...pt(-6.2, 3),
      ...pt(-7, 11),
    ]);
    poly(j, [
      ...pt(-5.5, 17.8),
      ...pt(-1.5, 17.3),
      ...pt(-2, 8),
      ...pt(-2.4, 1),
      M[0] - 2,
      M[1] - 0.3,
      ...D,
      ...(o.couche ? cuisse(3, 5.5) : [hx - 7, hy + 3]),
      ...pt(-6.2, 3),
      ...pt(-7, 11),
    ]);
    if (!o.couche) poly(j, [...pt(3.5, 2.5), hx + 3.6, hy + 4, F[0] - 2.6, F[1], F[0] - 1, F[1] - 0.2, hx + 4.6, hy + 4]);
    limb(j, ...pt(2.6, 16), 0.5, ...pt(2.2, 2), 0.5);
    limb(j, ...pt(2.2, 1), 0.5, M[0] + 2.5, M[1] - 0.6, 0.5);
    for (const w of [13, 9, 5]) disc(B, ...pt(3.5, w), 0.75, 0.75, 6);
    poly(B, [...pt(-6.3, 3.2), ...pt(5.5, 2.6), ...pt(5.5, 1), ...pt(-6.3, 1.5)]);
    poly(7, [...pt(2.3, 3.4), ...pt(4.3, 3.3), ...pt(4.3, 0.4), ...pt(2.3, 0.5)]);
    poly(J, [...pt(-6.2, 18), ...pt(4.8, 17.9), ...pt(5.9, 14), ...pt(-0.5, 12.6), ...pt(-7, 13.2)]);
    poly(j, [...pt(-6.2, 18), ...pt(-1.5, 18), ...pt(-2, 12.7), ...pt(-7, 13.2)]);
    return D;
  }
  bras(-1, m2, j, j, o.b2);
  /* sous une couverture, on ne voit pas ses jambes */
  if (jambes) {
    jambe(gB, Q, -hA - 0.4, B, null);
    jambe(gA, A, hA + 0.4, PA, lit ? TOILE[1] : 2);
  }
  // le sac à dos : cuir, rabat, et parfois quelqu'un dedans
  if (sac) {
    const a = pt(-9.8, 9.5);
    at(a[0], a[1], 1, ln, () => {
      if (sac === 2) {
        const h = Math.sin(t * 1.7) * 0.8,
          R = lit ? 15 : 7;
        for (const [u, w] of [
          [-2.2, -12.5],
          [1.2, -11.8],
        ]) {
          limb(R, u * 0.7, -6, 0.6, u, w + h, 0.5);
          disc(13, u, w + h, 1.35, 1.35, 7);
          if ((t * 0.23) % 1 < 0.96) rect(B, u + 0.1, w + h - 0.5, 0.7, 1.1);
        }
        poly(R, [-4.5, -6, -6.8, -9.5 + h, -5, -12.5 + h, -4.6, -10 + h, -3, -10.5 + h, -3, -6]);
      }
      const C1 = lit ? '#8a5a3c' : '#3a2a2c',
        C2 = lit ? '#5e3b2c' : '#251c22';
      poly(C1, [-5.2, -7.5, 4.5, -7.5, 5, 6, 3.5, 8.5, -4.5, 8.5, -6, 5.5]);
      poly(C2, [-5.2, -7.5, -2, -7.5, -2.5, 8.5, -4.5, 8.5, -6, 5.5]);
      poly(lit ? '#a8734c' : '#4a3632', [-5.5, -8, 4.8, -8, 5, -2.5, -0.5, -0.5, -5.8, -2.5]);
      rect(B, -1.2, -2.5, 1.8, 3);
    });
  }
  /* le bas du ciré, ou la taille du pantalon, vont avec les cuisses */
  const lx = (gA[0] + gB[0]) / 2 - hx,
    ly = (gA[1] + gB[1]) / 2 - hy,
    ll = Math.hypot(lx, ly) || 1,
    cuisse = (u, v) => [hx + (lx / ll) * u - (ly / ll) * v, hy + (ly / ll) * u + (lx / ll) * v];
  let bord = cuisse(4, 4); // d'où l'eau goutte
  if (cire) bord = manteau();
  else {
    const z = souffle * 0.5;
    poly(PA, [...pt(5.1, 3), ...pt(-5.3, 3), ...cuisse(1, 5), ...cuisse(6, 4), ...cuisse(6, -4), ...cuisse(1, -5)]);
    poly(J, [
      ...pt(-5, 17.7),
      ...pt(4.2, 17.5),
      ...pt(6 + z, 13),
      ...pt(5.6 + z, 8),
      ...pt(5, 2),
      ...pt(-5.2, 2),
      ...pt(-5.6, 7),
      ...pt(-6.4, 13),
    ]);
    poly(j, [
      ...pt(-5, 17.7),
      ...pt(-1.4, 17.4),
      ...pt(-1.8, 9),
      ...pt(-1.6, 2),
      ...pt(-5.2, 2),
      ...pt(-5.6, 7),
      ...pt(-6.4, 13),
    ]);
    limb(CHEMISE[4], ...pt(-1.6, 17.4), 0.95, ...pt(-3.6, 2.4), 0.8);
    limb(CHEMISE[3], ...pt(1.4, 17.6), 1, ...pt(3.6 + z * 0.6, 9), 0.95);
    limb(CHEMISE[3], ...pt(3.6 + z * 0.6, 9.3), 0.95, ...pt(3.4, 2.4), 0.8);
    disc(7, ...pt(3.4, 3.2), 0.9, 0.9, 6);
  }
  if (sac) {
    limb(lit ? '#5e3b2c' : '#251c22', ...pt(-4.5, 17), 0.9, ...pt(2.5, 8), 0.8);
    limb(lit ? '#5e3b2c' : '#251c22', ...pt(2.5, 8), 0.8, ...pt(-5, 4), 0.8);
  }
  if (mouille > 0.2)
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.9 + i * 0.27) % 1;
      poly(
        lit ? '#8fd6da' : '#3f7f92',
        [
          bord[0] + i * 3,
          bord[1] + u * 14,
          bord[0] + i * 3 + 0.6,
          bord[1] + u * 14 + 2.2,
          bord[0] + i * 3 - 0.6,
          bord[1] + u * 14 + 2.2,
        ],
        mouille * (1 - u),
      );
    }
  /* la tête et le cou ; le col et l'écharpe passent devant. C'est la tête des gros plans (tete.js) : elle regarde où elle va, un rien tournée vers nous. */
  const sienne = { a: FIGURE.tour, cire: cire && chap, lit, sens: o.sens, peur, ferme: ferme || (t * 0.31) % 1 > 0.965 };
  if (avecTete) at(H[0], H[1], 1, n * 0.85, () => uneTete(sienne));
  if (!cire)
    poly(CHEMISE[2], [...pt(-4.8, 17), ...pt(-3.8, 20), ...pt(3, 20.2), ...pt(4.6, 17.6), ...pt(2.4, 15.2), ...pt(-1, 16.4)]);
  if (cire && echarpe) {
    const w = Math.sin(t * 5 + 1) * 1.2,
      r = -pan * 0.62;
    /* le bout qui vole, noué derrière */
    poly(CO, [
      E[0] - 4.5,
      E[1] - 1,
      E[0] - 9 - r * 0.8,
      E[1] + 4 + w - Math.abs(r) * 0.3,
      E[0] - 13 - r * 1.6,
      E[1] + 7 + w * 1.6 - Math.abs(r) * 0.6,
      E[0] - 11 - r * 1.5,
      E[1] + 10 + w * 1.5 - Math.abs(r) * 0.6,
      E[0] - 7 - r * 0.6,
      E[1] + 7 + w - Math.abs(r) * 0.3,
      E[0] - 3.5,
      E[1] + 2,
    ]);
    /* elle fait le tour du cou, serrée contre lui : haute sur la nuque, basse sous le menton ; deux tours, et un pli */
    at(E[0], E[1], 1, n * 0.6, () => echarpeAuCou(CO, 7));
  }
  if (avecTete) {
    const libres = COIFFURE.cle === 'libres',
      /* la nuque tourne avec la tête */
      nc = Math.cos(n * 0.85),
      ns = Math.sin(n * 0.85),
      q = uneTete.echelle() / 0.125,
      a = [H[0] - (3.8 * nc + 5.2 * ns) * q, H[1] + (5.2 * nc - 3.8 * ns) * q],
      r = -pan * (libres ? 0.65 : 0.4),
      w = Math.sin(t * 2.3) * 0.6,
      K = o.couche,
      b = K ? [a[0] - cL * 0 - sL * 8, a[1] + cL * 8 - 1] : [a[0] - 2.2 - r * 0.5 + w * 0.5, a[1] + 8 - Math.abs(r) * 0.35],
      c = K ? [b[0] - sL * 7, b[1] + cL * 7] : [b[0] - 1 - r * 0.8 + w, b[1] + 8.5 - Math.abs(r) * 0.5];
    if (libres) cheveuxLibres(a, b, c, lit);
    else tresse(o.natte ? [a, ...o.natte] : [a, b, c], 2.6, 1.5, 5, lit, undefined, { tour: Math.PI / 2 });
    /* sa natte sort de dessous le suroît */
    if (cire && chap) at(H[0], H[1], 1, n * 0.85, () => uneTete.recouvrir(sienne));
  }
  if (objet) objet();
  return bras(1, m1, J, j, o.b1);
}
/* le contour qui enveloppe un nuage de points */
const hull = P => {
  P = P.map(p => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    h = [];
  for (const s of [P, P.slice().reverse()]) {
    const n = h.length;
    for (const p of s) {
      while (h.length >= n + 2 && c(h.at(-2), h.at(-1), p) <= 0) h.pop();
      h.push(p);
    }
    h.pop();
  }
  return h;
};
/* EN MARCHE, VUE DE FACE OU DE DOS ── ses jambes et ses bras ont une profondeur : x, devant elle ; z, sur le côté ; y, vers le bas.
   u : où elle en est, un tour pour deux pas ; s : jusqu'où va son pied, devant et derrière ; pente : de combien le sol monte devant elle ; k : 0 arrêtée, 1 elle marche. */
const LEVEE = 0.6; // la part du temps où un pied reste posé
function enjambee({ u, s = 6, pente = 0, k = 1 }, hy, cote) {
  const p = cycle(u + (cote > 0 ? 0 : 0.5)),
    pose = p < LEVEE,
    q = pose ? p / LEVEE : (p - LEVEE) / (1 - LEVEE),
    x = k * s * (pose ? 1 - 2 * q : 2 * ease(q) - 1),
    /* le talon quitte le sol avant la pointe ; en l'air, le genou monte */
    talon = k * (pose ? Math.max(0, (q - 0.7) / 0.3) * 0.6 : (1 - q) ** 1.4 * 0.6),
    y = -4 - pente * x - k * (pose ? 0 : (3.2 + 0.42 * s + 5 * Math.max(0, pente)) * Math.sin(Math.PI * q ** 0.8)) - talon * 2.4,
    [gx, gy] = ik(0, hy, x, Math.max(y, hy + 6), CUISSE, TIBIA, 1);
  return { x, y, gx, gy, talon };
}
/* le bras de ce côté : il va à l'envers de la jambe. Rend sa main [x, y, z], puis son coude : il se plie en arrière. */
function balancer({ u, k = 1 }, ye, cote) {
  const a = -k * Math.cos(TAU * (cycle(u + (cote > 0 ? 0 : 0.5)) - LEVEE * 0.06)),
    x = 6.6 * a + 1.5 * k;
  const y = ye + 20.5 - 0.05 * x * x - 1.6 * Math.max(0, a),
    [ex, ey] = ik(0, ye + 2.2, x, y, 9.6, 9.4, -1);
  return [
    [x, y, cote * (8 - Math.max(0, a))],
    [ex, ey, cote * 7.6],
  ];
}
/* ce qui est plus loin de nous paraît un peu plus haut */
const FUITE = 0.16;
/* sa botte, vue de biais : c, ce qu'on voit de sa longueur ; s, si la pointe vient vers nous ; talon : de combien il est levé */
function botte(x, y, c, s, talon) {
  const [a, b] = c < 0 ? [5 * c, 0] : [0, 5 * c],
    h = talon * 5.5;
  /* elle s'en va : le talon levé montre la semelle */
  const bas = s < 0 ? 4 + h * 0.15 : 4 - h * 0.35;
  poly(0, [
    x - 2.8,
    y - 6,
    x + 2.8,
    y - 6,
    x + 3 + b * 0.9,
    y + 0.8,
    x + 3 + b,
    y + bas,
    x - 3 + a,
    y + bas,
    x - 3 + a * 0.9,
    y + 0.8,
  ]);
  const l = s < 0 ? Math.max(0.8, h * 0.9) : 0.8;
  poly(2, [x - 3 + a, y + bas - l, x + 3 + b, y + bas - l, x + 3 + b, y + bas, x - 3 + a, y + bas]);
}

/* le demi-tour : le même corps, mais avec une épaisseur. On le fait tourner sur lui-même et on le regarde passer de face.
   Chaque point a un avant (x) et un côté (z, vers nous) ; f : 0 elle regarde où elle va, pi/2 elle nous regarde, pi d'où elle vient. En dessous de 0, elle nous tourne le dos.
   o.pas : elle marche en même temps (enjambee). */
function demiTour(o, f) {
  const c = Math.cos(f),
    s = Math.sin(f),
    X = (x, z = 0) => x * c - z * s,
    D = (x, z = 0) => x * s + z * c,
    { hy, lit, sac, t, cire = 1 } = o,
    hx = o.hx * c,
    CHEMISE = chemise(lit),
    J = cire ? (lit ? 14 : 6) : CHEMISE[0],
    j = cire ? (lit ? 6 : 0) : CHEMISE[1],
    SK = lit ? 40 : 32,
    s2 = lit ? 41 : 33,
    PA = lit ? TOILE[0] : 1,
    CO = lit ? 15 : 7,
    HL = lit ? 47 : 39,
    IR = lit ? 42 : 34,
    BL = lit ? 45 : 37,
    BO = lit ? 46 : 38,
    B = 0,
    W = (a, l) => Math.hypot(a * c, l * s),
    L = [],
    met = (d, fn) => L.push([d, fn]),
    ye = hy - 17.5,
    yb = hy + 11.5,
    g = Math.sign(c) || 1;
  // les jambes : un pied pivote pendant que l'autre porte, puis l'inverse
  if (o.pas)
    for (const k of [-1, 1]) {
      const z = k * 2.7,
        q = enjambee(o.pas, hy, k),
        [x, y] = [X(q.x, z * 1.15), q.y + FUITE * q.x * s];
      met(D(q.x, z) * 0.3 - 20, () => {
        const c1 = k * c > 0 ? PA : B,
          [kx, ky] = [X(q.gx, z * 1.2), q.gy + FUITE * q.gx * s];
        limb(c1, X(0, z * 0.8), hy, 4, kx, ky, 3.3);
        limb(c1, kx, ky, 3.3, x, y, 2.5);
        botte(x, y, c, s, q.talon);
      });
    }
  else
    for (const k of [-1, 1]) {
      const P0 = k > 0 ? o.A : o.Q,
        z = k * 2.7,
        lev = Math.max(0, Math.sin(f * 2 + (k > 0 ? 0 : Math.PI))) * 3.2,
        x = X(P0[0] * 0.55, z),
        y = P0[1] - lev,
        a = k > 0 ? Math.min(Math.PI, Math.max(0, f * 1.5 - 0.2)) : Math.max(0, Math.min(Math.PI, f * 1.5 - Math.PI * 0.44)),
        tx = Math.cos(a),
        lg = Math.abs(tx);
      met(D(0, z) * 0.3 - 20, () => {
        const kx = x * 0.55 + X(1.8, z) * 0.5,
          ky = (hy + y) / 2 + 1;
        limb(k * c > 0 ? PA : B, X(0, z * 0.8), hy, 4, kx, ky, 3.2);
        limb(k * c > 0 ? PA : B, kx, ky, 3.2, x, y, 2.4);
        poly(B, [
          x - 3 - (tx < 0 ? lg * 4.5 : 0),
          y - 5.5,
          x + 3 + (tx > 0 ? lg * 0 : 0),
          y - 5.5,
          x + 3 + (tx > 0 ? lg * 4.8 : 0),
          y + 1.2,
          x + 3 + (tx > 0 ? lg * 5 : 0),
          y + 4,
          x - 3 - (tx < 0 ? lg * 5 : 0),
          y + 4,
          x - 3 - (tx < 0 ? lg * 4.8 : 0),
          y + 1.2,
        ]);
        poly(2, [
          x - 3 - (tx < 0 ? lg * 5 : 0),
          y + 3.2,
          x + 3 + (tx > 0 ? lg * 5 : 0),
          y + 3.2,
          x + 3 + (tx > 0 ? lg * 5 : 0),
          y + 4,
          x - 3 - (tx < 0 ? lg * 5 : 0),
          y + 4,
        ]);
      });
    }
  // le sac et la natte, dans le dos
  if (sac) {
    const q = X(-9.5),
      w = W(4.8, 5.6);
    met(D(-9.5), () => {
      const C1 = lit ? '#8a5a3c' : '#3a2a2c',
        C2 = lit ? '#5e3b2c' : '#251c22';
      poly(C1, [
        q - w,
        ye + 0.5,
        q + w,
        ye + 0.5,
        q + w * 1.04,
        ye + 13,
        q + w * 0.8,
        ye + 16,
        q - w * 0.8,
        ye + 16,
        q - w * 1.04,
        ye + 13,
      ]);
      poly(C2, [
        q - g * w,
        ye + 0.5,
        q - g * w * 0.45,
        ye + 0.5,
        q - g * w * 0.45,
        ye + 16,
        q - g * w * 0.8,
        ye + 16,
        q - g * w * 1.04,
        ye + 13,
      ]);
      poly(lit ? '#a8734c' : '#4a3632', [
        q - w * 1.05,
        ye,
        q + w * 1.05,
        ye,
        q + w * 0.95,
        ye + 6,
        q,
        ye + 7.5,
        q - w * 0.95,
        ye + 6,
      ]);
    });
  }
  met(D(-6) - 0.5, () => {
    const a = X(-4.2),
      b = X(-6.8),
      e = X(-8);
    if (COIFFURE.cle === 'libres') cheveuxLibres([hx + a, ye - 3], [hx + b, ye + 5], [hx + e, ye + 13], lit, W(1, 1.35));
    else {
      tresse(
        [
          [hx + a, ye - 3],
          [hx + b, ye + 5],
          [hx + e, ye + 14],
        ],
        2.6,
        1.5,
        5,
        lit,
        undefined,
        { tour: Math.PI / 2 + f },
      );
    }
  });
  // le ciré : des tronçons d'ellipse ; le pan sombre est celui du dos
  met(0, () => {
    const N = cire
        ? [
            [ye - 0.3, 4.9, 6.4],
            [ye + 6.5, 6, 6.6],
            [ye + 15.5, 5.7, 6.1],
            [hy + 3.5, 6.6, 7.2],
            [yb, 7.5, 8.8],
          ]
        : [
            [ye - 0.2, 4.7, 6.3],
            [ye + 5, 5.9, 6.4],
            [ye + 11, 5.6, 5.9],
            [hy - 1.6, 5.2, 5.5],
          ],
      R = N.map(([y, a, l]) => [y, W(a, l), X(-0.4 * a, g * 0.92 * l)]);
    poly(J, [
      ...R.flatMap(([y, w]) => [hx - w, y]),
      ...R.slice()
        .reverse()
        .flatMap(([y, w]) => [hx + w, y]),
    ]);
    if (Math.abs(c) > 0.12)
      poly(j, [
        ...R.flatMap(([y, w]) => [hx - g * w, y]),
        ...R.slice()
          .reverse()
          .flatMap(([y, w, q]) => [hx + q, y]),
      ]);
    if (cire) {
      const v = X(5.6);
      if (s > 0.1) {
        limb(j, hx + v * 0.92, ye + 2, 0.55, hx + v * 1.15, yb - 0.5, 0.6);
        for (const y of [4.5, 8.5, 12.5]) disc(B, hx + v * 0.98 + 1.3 * s, ye + y, 0.75, 0.75, 6);
      }
      const [, w] = R[2],
        b = X(5.5);
      poly(B, [hx - w * 1.01, ye + 14.5, hx + w * 1.01, ye + 14.5, hx + w * 1.03, ye + 16.2, hx - w * 1.03, ye + 16.2]);
      if (s > 0.2) poly(7, [hx + b - 1, ye + 14.1, hx + b + 1.2, ye + 14.1, hx + b + 1.2, ye + 16.7, hx + b - 1, ye + 16.7]);
    } else {
      /* le pantalon jusqu'à la taille, et les bretelles */
      const w = W(5.4, 5.7);
      poly(PA, [hx - w, hy - 2, hx + w, hy - 2, hx + w * 1.04, hy + 2.6, hx - w * 1.04, hy + 2.6]);
      for (const k of [-1, 1])
        if (D(3.4, k * 3.4) > -1.5)
          limb(CHEMISE[k * c > 0 || s > 0.5 ? 3 : 4], hx + X(1.4, k * 3.7), ye - 0.2, 1, hx + X(4.8, k * 3), hy - 1.6, 0.85);
    }
    if (sac)
      for (const k of [-1, 1]) {
        const u = X(3.6, k * 3.9);
        if (D(3.6, k * 3.9) > 0) limb(lit ? '#5e3b2c' : '#251c22', hx + u, ye, 0.9, hx + u * 1.06, ye + 11, 0.8);
      }
  });
  // les bras. Rend où est la main, devant ou derrière, puis le coude et la main tels qu'on les voit
  const brasEnMarche = k => {
    if (k > 0 && (o.porte || o.lampe)) {
      const u = [X(o.m1[0], FLANC), o.m1[1]];
      return [0, ik(hx + X(0, 6.3), ye + 2.2, ...u, 9.6, 9.4, c > 0.6 ? 1 : -Math.sign(X(0, 1)) || 1)];
    }
    const [m, e] = balancer(o.pas, ye, k);
    return [m[0], [e, m].flatMap(([x, y, z]) => [X(x, z), y + FUITE * x * s])];
  };
  if (o.pas)
    for (const k of [-1, 1]) {
      const z = k * 6.3,
        [x, G0] = brasEnMarche(k);
      met(D(x, z) * 0.6 + (Math.abs(c) > 0.5 ? k * c * 6 : 2.6 * s), () => {
        const S0 = [hx + X(0, z), ye + 2.2],
          C1 = (Math.abs(s) > 0.6 ? S0[0] < hx : k * c > 0) ? J : j;
        limb(C1, S0[0], S0[1], 3.3, G0[0], G0[1], 2.9);
        limb(C1, G0[0], G0[1], 2.9, lp(G0[0], G0[2], 0.86), lp(G0[1], G0[3], 0.86), 2.6);
        disc(k * c > 0 || s > 0.4 ? SK : s2, G0[2], G0[3], 2.1, 2.2, 7);
      });
    }
  // sur place, la lanterne passe d'une main à l'autre, devant elle
  else
    for (const k of [-1, 1]) {
      const z = k * 6.3,
        u = ye + 2.2,
        p = o.lampe ? s ** 0.8 : 0,
        near = k > 0,
        M = near ? o.m1 : o.m2,
        hz = [X(M[0] * 0.6, k * 7.6), lp(M[1], hy + 5.6, 0.7)],
        ln = [X(o.m1[0]), o.m1[1]],
        tient = o.porte ? 1 : o.lampe ? (near ? Math.max(p, c > 0 ? 1 : 0) : Math.max(p, c < 0 ? 1 : 0)) : 0,
        h = [lp(hz[0], ln[0], tient), lp(hz[1], ln[1], tient)];
      met(D(tient * 5, z) + (k * c > 0 ? 1 : -1) * 2 + tient * 3 * s, () => {
        const S0 = [hx + X(0, z), u],
          G0 = ik(S0[0], S0[1], h[0], h[1], 9.6, 9.4, h[0] > S0[0] ? 1 : -1),
          C1 = k * c > 0 || s > 0.55 ? J : j;
        limb(C1 === J && s > 0.55 && k * c < 0 ? j : C1, S0[0], S0[1], 3.3, G0[0], G0[1], 2.9);
        limb(C1, G0[0], G0[1], 2.9, lp(G0[0], G0[2], 0.86), lp(G0[1], G0[3], 0.86), 2.6);
        disc(k * c > 0 || s > 0.4 ? SK : s2, G0[2], G0[3], 2.1, 2.2, 7);
      });
    }
  // la tête tourne avec elle, et le col passe devant
  met(3, () => {
    at(hx + X(0.8), ye - COU, 1, 0, () => uneTete({ a: FIGURE.tour * (s < 0 ? 1 : c), cire, lit, sens: o.sens, ferme: 0 }));
    if (!cire)
      poly(CHEMISE[2], [
        hx - W(4.6, 5),
        ye + 1.4,
        hx - W(4, 4.2),
        ye - 2,
        hx + X(3),
        ye + 0.6,
        hx + W(4, 4.2),
        ye - 2,
        hx + W(4.6, 5),
        ye + 1.4,
        hx + X(4),
        ye + 2.6,
      ]);
  });
  if (cire)
    met(3.5, () => {
      const w = W(5.2, 5.6);
      at(hx, ye, 1, 0, () => echarpeAuCou(CO, 7, (g * w) / 5.6));
      const a = hx + X(-4.5),
        e = hx + X(-11);
      if (s < 0.75) poly(CO, [a, ye - 1, e, ye + 4, e - g * 1.5, ye + 8, e + g * 3, ye + 7, a + g * 1.5, ye + 2.5]);
    });
  L.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of L) fn();
}
/* de dos. Face à l'échelle : une main, un pied, puis les autres ; chaque main tient son barreau pendant que l'autre monte. pas : elle s'en va en marchant (enjambee). u : où elle en est. pend : ses jambes pendent sous le dernier barreau, qui est à la hauteur barre.
   main : où est la main qui porte quelque chose ; ce bras-là ne grimpe pas, ne se balance pas. */
function deDos({ u, main, pas = null, pend = 0, barre = 0, lit = 1, cire = 1, sac = 0, t = 0 }) {
  const CHEMISE = chemise(lit),
    J = cire ? (lit ? 14 : 6) : CHEMISE[0],
    j = cire ? (lit ? 6 : 0) : CHEMISE[1],
    B = 0,
    r = RG / 2 / EO,
    barreau = x => {
      x = cycle(x);
      return (x < 0.5 ? lp(1, -1, x * 2) : lp(-1, 1, ease(x * 2 - 1))) * r;
    },
    w = Math.sin((pas ? pas.u : u) * TAU) * (pas?.k ?? 1),
    hx = w * 0.7,
    hy = -26,
    ye = hy - 17.5,
    /* le genou et le coude partent surtout devant elle : d'ici, on ne les voit s'écarter qu'un peu */
    plie = (x, y, u, v, l, k) => {
      const d = Math.hypot(u - x, v - y),
        e = Math.sqrt(Math.max(0, (l * l - d * d) / 4)) * 0.42;
      return [(x + u) / 2 + k * e, (y + v) / 2 - Math.max(0, l - d) * 0.12, u, v];
    };
  if (pas)
    for (const k of [-1, 1].sort((a, b) => enjambee(pas, hy, b).x - enjambee(pas, hy, a).x)) {
      const q = enjambee(pas, hy, k),
        c = k < 0 ? (lit ? TOILE[0] : 1) : B,
        [x, y] = [k * 3.1, q.y - FUITE * q.x],
        [gx, gy] = [k * 3.3, q.gy - FUITE * q.gx];
      limb(c, hx + k * 2.4, hy, 4, gx, gy, 3.3);
      limb(c, gx, gy, 3.3, x, y, 2.5);
      botte(x, y, 0, -1, q.talon);
    }
  else
    for (const k of [-1, 1]) {
      const y = lp(-6 - barreau(k > 0 ? u + 0.5 : u), k > 0 ? -2 : -3.4, pend),
        g = plie(hx + k * 2.7, hy, k * 4, y, CUISSE + TIBIA, k),
        c = k < 0 ? (lit ? TOILE[0] : 1) : B;
      limb(c, hx + k * 2.7, hy, 4, g[0], g[1], 3.2);
      limb(c, g[0], g[1], 3.2, g[2], g[3], 2.4);
      at(g[2], g[3], 1, 0, () => {
        poly(B, [-2.9, -6, 2.9, -6, 3.1, 3.2, -3.1, 3.2]);
        poly(k < 0 ? 1 : 0, [-2.9, -6, 2.9, -6, 2.8, -4.3, -2.8, -4.3]);
        poly(2, [-3.1, 3, 3.1, 3, 3.1, 4, -3.1, 4]);
      });
    }
  for (const k of [-1, 1]) {
    const vu = ([x, y, z]) => [hx + z, y - FUITE * x],
      g =
        main && main[0] * k > 0
          ? ik(hx + k * 5.6, ye + 2.4, main[0], main[1], 9.6, 9.4, k)
          : pas
            ? balancer(pas, ye, k).toReversed().flatMap(vu)
            : plie(hx + k * 5.6, ye + 2.4, k * lp(7.4, 5.6, pend), Math.min(-53 - barreau(k > 0 ? u : u + 0.5), barre), 19, k),
      c = k < 0 ? J : j;
    limb(c, hx + k * 5.6, ye + 2.4, 3.4, g[0], g[1], 3);
    limb(c, g[0], g[1], 3, lp(g[0], g[2], 0.84), lp(g[1], g[3], 0.84), 2.6);
    if (!cire) limb(CHEMISE[2], lp(g[0], g[2], 0.7), lp(g[1], g[3], 0.7), 2.9, lp(g[0], g[2], 0.9), lp(g[1], g[3], 0.9), 2.8);
    disc(k < 0 ? (lit ? 40 : 32) : lit ? 41 : 33, g[2], g[3], 2.3, 2.1, 7);
  }
  if (cire) {
    poly(J, [
      hx - 5.6,
      ye - 0.4,
      hx + 5.6,
      ye - 0.4,
      hx + 7,
      ye + 4,
      hx + 6.2,
      hy - 1,
      hx + 8.4 - w * 0.6,
      hy + 11,
      hx + 0.4,
      hy + 11.8,
      hx - 8.4 - w * 0.6,
      hy + 11,
      hx - 6.2,
      hy - 1,
      hx - 7,
      ye + 4,
    ]);
    poly(j, [
      hx + 0.6,
      ye - 0.4,
      hx + 5.6,
      ye - 0.4,
      hx + 7,
      ye + 4,
      hx + 6.2,
      hy - 1,
      hx + 8.4 - w * 0.6,
      hy + 11,
      hx + 0.4,
      hy + 11.8,
    ]);
    limb(B, hx, hy + 1, 0.4, hx + 0.3, hy + 11.6, 0.6);
    poly(B, [hx - 6.3, hy - 2.6, hx + 6.3, hy - 2.6, hx + 6.4, hy - 0.8, hx - 6.4, hy - 0.8]);
  } else {
    poly(lit ? TOILE[0] : 1, [hx - 5.7, hy - 3, hx + 5.7, hy - 3, hx + 6, hy + 3, hx + 0.3, hy + 4.4, hx - 6, hy + 3]);
    poly(B, [hx + 0.2, hy - 3, hx + 5.7, hy - 3, hx + 6, hy + 3, hx + 0.3, hy + 4.4], 0.55);
    poly(J, [hx - 5.4, ye - 0.4, hx + 5.4, ye - 0.4, hx + 6.8, ye + 3.4, hx + 5.6, hy - 2, hx - 5.6, hy - 2, hx - 6.8, ye + 3.4]);
    poly(j, [hx + 0.4, ye - 0.4, hx + 5.4, ye - 0.4, hx + 6.8, ye + 3.4, hx + 5.6, hy - 2, hx + 0.2, hy - 2]);
    limb(CHEMISE[3], hx - 4, ye - 0.2, 0.9, hx, ye + 8.4, 0.9);
    limb(CHEMISE[4], hx + 4, ye - 0.2, 0.9, hx, ye + 8.4, 0.9);
    limb(CHEMISE[4], hx, ye + 8, 0.9, hx, hy - 2, 0.9);
    disc(7, hx, ye + 8.4, 1.2, 1.2, 6);
  }
  if (sac) {
    poly(lit ? '#8a5a3c' : '#3a2a2c', [
      hx - 5.6,
      ye + 0.6,
      hx + 5.6,
      ye + 0.6,
      hx + 6,
      ye + 12,
      hx + 4.4,
      ye + 15,
      hx - 4.4,
      ye + 15,
      hx - 6,
      ye + 12,
    ]);
    poly(lit ? '#a8734c' : '#4a3632', [hx - 5.8, ye, hx + 5.8, ye, hx + 5.4, ye + 6, hx, ye + 7.6, hx - 5.4, ye + 6]);
  }
  const x = hx + w * 0.4,
    y = ye - COU;
  poly(cire ? (lit ? 15 : 7) : CHEMISE[2], [hx - 4.8, ye + 1, hx - 4, ye - 2.6, hx + 4, ye - 2.6, hx + 4.8, ye + 1]);
  poly(B, [
    x - 6,
    y - 6.4,
    x - 3.6,
    y - 10.8,
    x + 1,
    y - 11.8,
    x + 4.6,
    y - 10,
    x + 6.2,
    y - 5,
    x + 5.8,
    y + 2.4,
    x + 3,
    y + 7.4,
    x - 1.4,
    y + 8,
    x - 4.8,
    y + 5,
    x - 6.2,
    y - 0.6,
  ]);
  poly('#2b2350', [x - 4.8, y - 5.6, x - 2.8, y - 9.4, x + 0.6, y - 10.4, x - 0.8, y - 1, x - 2.8, y + 4.6, x - 5, y - 0.6]);
  poly('#1f173d', [x + 0.6, y - 10.4, x + 4, y - 8.6, x + 4.8, y - 3, x + 2.4, y + 4.4, x - 0.8, y - 1]);
  if (COIFFURE.cle === 'libres') cheveuxLibres([x, y + 5], [x, y + 13], [x + w * 0.6, y + 21], lit, 1.3);
  else
    tresse(
      [
        [x - 0.2, y + 5],
        [x * 0.8, y + 13],
        [hx - w * 1.2 + Math.sin(t * 2) * 0.3, y + 24],
      ],
      2.6,
      1.5,
      5,
      lit,
    );
  if (cire) {
    const H = [];
    for (let i = 0; i < 14; i++) H.push(x + Math.cos((i / 14) * TAU) * 10.8, y - 4 + Math.sin((i / 14) * TAU) * 3.4);
    poly(J, [x - 6.4, y - 4, x - 5.6, y - 9, x - 2, y - 12.2, x + 2.4, y - 12, x + 5.8, y - 8.8, x + 6.4, y - 4]);
    poly(j, [x + 0.6, y - 4, x + 0.8, y - 12.1, x + 2.4, y - 12, x + 5.8, y - 8.8, x + 6.4, y - 4]);
    poly(J, H);
    poly(j, [x + 0.6, y - 7.4, x + 7, y - 6.6, x + 10.8, y - 4, x + 7, y - 1.4, x + 0.6, y - 0.6]);
  }
}
function dessineOriane(P, m) {
  /* là où un niveau pose sa propre nuit, elle est peinte en plein jour, comme le reste */
  const lit =
      m.sc.decor ||
      (m.lampe.lum > 0.25 && Math.hypot(m.lampe.x - P.x, m.lampe.y - (P.y - 18)) < 70) ||
      m.torches.some(t => t.feu && Math.hypot(t.x - P.x, t.y - P.y + 18) < 52)
        ? 1
        : 0,
    sac = P.sac ?? (m.crabe?.sac ? 2 : 1),
    cire = P.cire ?? 1,
    t = P.t;
  const pas = P.large,
    dos = pas
      ? pas.f < -1.05 && { u: 0, pas: { ...pas, u: pas.u + (P.f < 0 ? 0.5 : 0) } }
      : P.mode === 'echelle' && P.etat.e.face && { u: P.etat.u, pend: ease(P.etat.k || 0), barre: (P.etat.e.y1 - 2 - P.y) / EO };
  if (dos) {
    const main = (P.porte || (pas && P.lampe)) && [(P.main[0] - P.x) / EO, (P.main[1] - P.y) / EO];
    at(P.x, P.y, EO, 0, () => deDos({ ...dos, main, lit, cire, sac, t }));
    return;
  }
  const [hx, hy, ln, na, A, Q, m1, m2, rot, ox, oy] = P.Z;
  if (pas || P.demi > 0) {
    at(
      P.x,
      P.y,
      EO,
      0,
      () =>
        demiTour(
          {
            hx,
            hy,
            ln,
            na,
            A,
            Q,
            m1,
            m2,
            t,
            lit,
            sac,
            cire,
            pas,
            lampe: P.lampe && !(P.ceint > 0.5),
            porte: !!P.porte,
            sens: P.f,
          },
          azimut(P),
        ),
      P.f,
    );
    return;
  }
  at(
    P.x,
    P.y,
    EO,
    0,
    () =>
      at(ox, oy, 1, rot, () =>
        at(-ox, -oy, 1, 0, () =>
          corps({
            sens: P.f,
            hx,
            hy,
            ln,
            na,
            A,
            Q,
            m1,
            m2,
            pan: P.pan * P.f * P.f,
            t,
            lit,
            sac,
            cire,
            ouvert: P.plane ? 1 : 0,
            mouille: P.mouille,
            ferme: P.mode === 'sonnee' && !P.eveillee ? 1 : 0, // P.eveillee : encore à terre, elle a rouvert les yeux
            couche: P.mode === 'sonnee' && P.etat.sol > 0.4 ? 1 : 0,
            peur: P.vy > 170 && !P.sol ? 1 : 0,
            ro: Math.cos(P.ph * TAU) * P.amp * (P.mode === 'libre' ? 1 : 0),
          }),
        ),
      ),
    P.f,
  );
}
