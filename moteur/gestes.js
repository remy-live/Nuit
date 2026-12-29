/* ═════════════ LES GESTES ═════════════
   Un geste est une suite de poses clés, reliées par des courbes sans à-coup : le bassin part, l'épaule suit, la main arrive en dernier.
   Une pose : t, h bassin, l buste, n tête, A et Q les pieds [x, y, angle], u et w les mains (u : celle qui agit). null : le bras est libre, il balance.
   Unités du corps (1 = .62 pixel). Elle regarde vers +x, y monte vers le négatif. */
function suite(C, t) {
  const n = C.length;
  t = cl(t, C[0].t, C[n - 1].t);
  let i = 0;
  while (i < n - 2 && t > C[i + 1].t) i++;
  const a = C[i],
    b = C[i + 1],
    d = b.t - a.t || 1,
    k = (t - a.t) / d,
    z = C[i - 1],
    y = C[i + 2];
  const H = f => {
      const p = f(a),
        q = f(b);
      if (p == null || q == null) return k < 0.5 ? p : q;
      const g = z && f(z) != null ? ((q - f(z)) / (b.t - z.t)) * d : 0,
        h = y && f(y) != null ? ((f(y) - p) / (y.t - a.t)) * d : 0,
        s = k * k,
        c = s * k;
      return (2 * c - 3 * s + 1) * p + (c - 2 * s + k) * g + (3 * s - 2 * c) * q + (c - s) * h;
    },
    V = (o, m) => (a[o] && b[o] ? Array.from({ length: m }, (_, j) => H(e => (e[o] ? e[o][j] : null))) : k < 0.5 ? a[o] : b[o]);
  return { h: V('h', 2), l: H(e => e.l), n: H(e => e.n), A: V('A', 3), Q: V('Q', 3), u: V('u', 2), w: V('w', 2) };
}
/* ── lancer ── t : 0 le moment où le bras part. `lache` : l'instant où la main s'ouvre. */
const LANCERS = {
  /* léger : par-dessus l'épaule, d'une main ; l'autre bras vise puis se replie */
  leger: {
    lache: 0.62,
    duree: [0.56, 0.24],
    suite: 0.42,
    arme: { t: 0, h: [-5.5, -27.2], l: -0.24, n: -0.02, A: [8, -6.5, -0.25], Q: [-8, -4, 0.05], u: [-15, -52], w: [15, -49] },
    cles: [
      { t: 0.3, h: [-0.5, -28], l: -0.17, n: 0, A: [12, -4, -0.05], Q: [-8, -4.5, 0.25], u: [-16, -55], w: [13, -45] },
      { t: 0.48, h: [3, -28], l: 0.04, n: 0.02, A: [12, -4, 0], Q: [-8, -5.5, 0.5], u: [-5, -63], w: [6, -38] },
      { t: 0.62, h: [5, -27.5], l: 0.22, n: 0, A: [12, -4, 0], Q: [-8, -6, 0.7], u: [15, -60], w: [0, -34] },
      { t: 0.8, h: [6.5, -26.5], l: 0.42, n: -0.12, A: [12, -4, 0], Q: [-7, -7, 0.95], u: [23, -38], w: [-7, -33] },
      { t: 1.15, h: [7.5, -25.8], l: 0.5, n: -0.22, A: [12, -4, 0], Q: [-5, -8, 1], u: [9, -19], w: [-12, -34] },
      { t: 1.9, h: [6, -28.5], l: 0.12, n: 0, A: [9, -4, 0], Q: [1.5, -4, 0.1], u: [5, -26], w: [-5, -26] },
    ],
  },
  /* moyen : le bras pend, balance derrière puis remonte devant */
  moyen: {
    lache: 0.66,
    duree: [0.62, 0.29],
    suite: 0.42,
    arme: { t: 0, h: [-4, -24.5], l: 0.16, n: -0.12, A: [8, -4, -0.05], Q: [-8, -4, 0.1], u: [-15, -30], w: [12, -38] },
    cles: [
      { t: 0.26, h: [-1.5, -23.5], l: 0.24, n: -0.16, A: [10, -4, 0], Q: [-8, -4.5, 0.25], u: [-14, -25], w: [9, -36] },
      { t: 0.46, h: [2, -25.5], l: 0.16, n: -0.1, A: [11, -4, 0], Q: [-8, -5, 0.45], u: [4, -21], w: [1, -33] },
      { t: 0.66, h: [4.5, -28], l: 0.06, n: -0.08, A: [11, -4, 0], Q: [-8, -6, 0.7], u: [20, -38], w: [-8, -32] },
      { t: 0.86, h: [5.5, -28.5], l: 0.02, n: -0.12, A: [11, -4, 0], Q: [-7, -7, 0.9], u: [17, -57], w: [-13, -34] },
      { t: 1.25, h: [6, -28.5], l: 0.04, n: -0.05, A: [11, -4, 0], Q: [-3, -6, 0.6], u: [12, -44], w: [-9, -29] },
      { t: 1.9, h: [5, -29], l: 0.05, n: 0, A: [8.5, -4, 0], Q: [1, -4, 0.05], u: [5, -26], w: [-4, -26] },
    ],
  },
  /* lourd : à deux mains, ce sont les jambes qui poussent ; et ça la fait reculer */
  lourd: {
    lache: 0.68,
    duree: [0.62, 0.31],
    suite: 0.55,
    deux: 1,
    arme: { t: 0, h: [-6, -18.5], l: 0.1, n: -0.08, A: [6, -4, 0], Q: [-7, -4, 0.05], u: [14, -20], w: [5, -18] },
    cles: [
      { t: 0.24, h: [-6.5, -17], l: 0.14, n: -0.1, A: [7, -4, 0], Q: [-8, -4, 0.05], u: [14, -18], w: [5, -16] },
      { t: 0.48, h: [-1.5, -24.5], l: 0.02, n: -0.05, A: [8, -4, 0], Q: [-8, -4.5, 0.25], u: [17, -30], w: [8, -28] },
      { t: 0.68, h: [2.5, -29.5], l: -0.02, n: -0.05, A: [8, -4, 0], Q: [-8, -5.5, 0.55], u: [20, -44], w: [13, -43] },
      { t: 0.88, h: [1, -29.5], l: -0.12, n: -0.05, A: [8, -5, -0.1], Q: [-8, -4, 0.2], u: [17, -47], w: [12, -46] },
      { t: 1.3, h: [-4, -27.5], l: -0.1, n: 0.05, A: [4, -5.5, -0.05], Q: [-10, -4, 0], u: [11, -36], w: [-11, -36] },
      { t: 1.9, h: [-4, -29], l: 0.06, n: 0, A: [0, -4, 0], Q: [-7.5, -4, 0], u: [2, -26], w: [-8, -26] },
    ],
  },
};
/* où un objet tient dans la main, et comment elle le porte en marchant. Ce qui a un manche se tient toujours d'une main. */
const poids3 = b => (b.masse > 1 || (!b.rond && !b.manche && b.w >= 11) ? 'lourd' : Math.max(b.w, b.h) >= 8 ? 'moyen' : 'leger');
const PORTER = { leger: { u: [8, -29], w: null }, moyen: { u: [6, -27.5], w: null }, lourd: { u: [17, -27], w: [6, -25] } };
/* ── se hisser ── ici tout est repéré par le coin du rebord : x vers le dessus, y vers le haut négatif. H : la hauteur à monter, depuis ses pieds. */
function clesHisse(H, depuis) {
  const sol = H - 4,
    C = [];
  if (depuis === 'pend')
    C.push(
      { t: 0, h: [-6, 33], l: 0.06, n: -0.32, A: [-3, 57, 0.7], Q: [-7, 56, 0.85], u: [1.8, -0.6], w: [-0.8, -0.6] },
      { t: 0.2, h: [-6.5, 31], l: 0.05, n: -0.36, A: [-2.5, 44, -0.5], Q: [-9, 53, 0.9], u: [1.8, -0.6], w: [-0.8, -0.6] },
      { t: 0.55, h: [-8, 19], l: 0.16, n: -0.26, A: [-2.2, 33, -0.8], Q: [-9, 40, 0.8], u: [2.2, -0.6], w: [-0.4, -0.6] },
      { t: 0.78, h: [-7, 9], l: 0.3, n: -0.12, A: [-7, 30, 0.6], Q: [-3, 24, -0.6], u: [3.5, -0.6], w: [1, -0.6] },
    );
  else if (depuis === 'saut')
    C.push(
      { t: 0, h: [-10, sol - 23], l: 0.12, n: -0.22, A: [-7, sol, 0], Q: [-13, sol, 0.1], u: [-2, sol - 38], w: [-8, sol - 26] },
      {
        t: 0.13,
        h: [-10.5, sol - 17.5],
        l: 0.36,
        n: -0.42,
        A: [-7, sol, 0.05],
        Q: [-13, sol, 0.3],
        u: [-3, sol - 36],
        w: [-16, sol - 22],
      },
      {
        t: 0.34,
        h: [-8, Math.min(20, sol - 26)],
        l: 0.02,
        n: -0.22,
        A: [-7, Math.min(46, sol), 0.8],
        Q: [-11, Math.min(45, sol), 1],
        u: [2, -0.8],
        w: [-0.5, -0.8],
      },
      { t: 0.52, h: [-7, 8], l: 0.24, n: -0.12, A: [-7, 30, 0.6], Q: [-10, 27, 0.9], u: [3, -0.6], w: [0.8, -0.6] },
    );
  else
    C.push(
      { t: 0, h: [-10, sol - 25], l: 0.22, n: -0.05, A: [-7, sol, 0], Q: [-13, sol, 0.1], u: [1.5, -0.6], w: [-0.8, -0.6] },
      { t: 0.15, h: [-10.5, sol - 21.5], l: 0.34, n: -0.08, A: [-7, sol, 0], Q: [-13, sol, 0.2], u: [2.2, -0.6], w: [0.2, -0.6] },
    );
  const t = C.at(-1).t,
    k = H < 26 ? 0.8 : 1,
    j = Math.min(19, sol);
  C.push(
    {
      t: t + 0.24 * k,
      h: [-6.5, -2.5],
      l: 0.36,
      n: -0.1,
      A: [-8, j, 0.6],
      Q: [-11.5, Math.min(17, sol), 0.95],
      u: [3.5, -0.6],
      w: [1, -0.6],
    },
    {
      t: t + 0.36 * k,
      h: [-5.5, -5],
      l: 0.46,
      n: -0.16,
      A: [-3, Math.min(5, sol), 0.15],
      Q: [-11, Math.min(14, sol), 1.1],
      u: [4.5, -0.6],
      w: [2, -0.6],
    },
    { t: t + 0.52 * k, h: [-2.5, -9.5], l: 0.8, n: -0.4, A: [3.5, -4, 0], Q: [-8, 6, 1.25], u: [9, -0.6], w: [5.5, -0.6] },
    { t: t + 0.7 * k, h: [2, -16.5], l: 0.66, n: -0.36, A: [5, -4, 0], Q: [-5, -4, 0.95], u: [9.5, -12], w: [8, -6] },
    { t: t + 0.88 * k, h: [4, -25], l: 0.28, n: -0.1, A: [6.5, -4, 0], Q: [-1.5, -5.5, 0.35], u: [8.5, -23], w: [1, -22] },
    { t: t + 1.04 * k, h: [4, -29.4], l: 0.05, n: 0, A: [7.6, -4, 0], Q: [0.2, -4, 0], u: [7, -26], w: [1, -26] },
  );
  return C;
}
/* ── pousser, tirer ── ce que pèse ce qu'elle a devant elle, avec ce qui est posé dessus. Une force en newtons : elle en a 200 au plus. */
function resistance(m, q) {
  let M = q.masse;
  const vu = new Set([q]);
  for (let k = 0; k < 3; k++)
    for (const o of m.corps)
      if (!vu.has(o) && !o.fixe && !o.fantome && !o.lampe)
        for (const v of vu)
          if (Math.abs(o.x - v.x) < (o.w + v.w) / 2 - 1 && Math.abs(o.y + o.h / 2 - (v.y - v.h / 2)) < 2.5) {
            vu.add(o);
            M += o.masse;
            break;
          }
  const F = q.rond ? M * 4 : M * GRAV * S * 0.66 * (q.sub ? 0.25 : 1);
  return { F, classe: F < 29 ? 0 : F < 75 ? 1 : F < 200 ? 2 : 3 };
}
