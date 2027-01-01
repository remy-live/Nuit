/* ═════════════ LES MAINS ═════════════
   Taillées comme le visage de Doriane : des pans plats, deux tons francs, un contour net. La paume a ses plis, le dos ses ongles : on sait toujours de quel côté on la voit.
   Les doigts ne sont pas posés à la main : ils se ferment, phalange après phalange, et chacune s'arrête quand elle touche l'objet. Rien ne traverse rien.
   Repère : poignet en 0, doigts vers +y, paume vers +z, pouce vers +x. */
const M3 = {
  mul(a, b) {
    const r = [];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[j + 3] + a[i * 3 + 2] * b[j + 6];
    return r;
  },
  v(m, p) {
    return [
      m[0] * p[0] + m[1] * p[1] + m[2] * p[2],
      m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
      m[6] * p[0] + m[7] * p[1] + m[8] * p[2],
    ];
  },
  t: m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]],
  rx(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [1, 0, 0, 0, c, -s, 0, s, c];
  },
  ry(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  },
  rz(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  },
  /* colonnes */ col: (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]],
};
const v3 = {
    a: (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]],
    m: (p, k) => [p[0] * k, p[1] * k, p[2] * k],
    s: (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
    d: (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2],
    x: (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    n(p) {
      const l = Math.hypot(p[0], p[1], p[2]) || 1;
      return [p[0] / l, p[1] / l, p[2] / l];
    },
    l: (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k],
  },
  rad = a => (a * Math.PI) / 180;
/* clair, moyen, ombre */
const TONS = {
    peau: ['#eebb99', '#eebb99', '#c58a71'],
    pli: ['#c08268', '#c08268', '#9f624f'],
    ongle: ['#fbd5b6', '#fbd5b6', '#d9a288'],
    cire: ['#ffdd66', '#ffdd66', '#bb8833'],
    chemise: ['#4488aa', '#4488aa', '#2f6688'],
    revers: ['#9cc7d3', '#9cc7d3', '#6f9aaa'],
    creux: ['#553311', '#553311', '#332211'],
    bois: ['#aa6655', '#aa6655', '#6b3f3f'],
    coupe: ['#eebb99', '#eebb99', '#aa6655'],
    carton: ['#ee6644', '#ee6644', '#993c3c'],
    papier: ['#ffddbb', '#ffddbb', '#c99a7d'],
    fer: ['#556688', '#556688', '#334455'],
    verre: ['#ffeedd', '#ffeedd', '#88bbcc'],
    laiton: ['#ffdd66', '#ffdd66', '#aa7733'],
    feu: ['#ee6644', '#ee6644', '#ee6644'],
    feu2: ['#ffaa44', '#ffaa44', '#ffaa44'],
    feu3: ['#ffeeaa', '#ffeeaa', '#ffeeaa'],
    cireb: ['#ffddbb', '#ffddbb', '#dcae92'],
    braise: ['#ffdd66', '#ff9944', '#ee6644'],
  },
  MATS = Object.keys(TONS);
/* ── ce qu'on peut toucher ── une forme : sa distance, et sa surface */
const cone = (p, a, b, ra, rb) => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2],
    u = p[0] - a[0],
    v = p[1] - a[1],
    w = p[2] - a[2];
  let h = (u * x + v * y + w * z) / (x * x + y * y + z * z || 1);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  return Math.hypot(u - x * h, v - y * h, w - z * h) - (ra + (rb - ra) * h);
};
const lisse = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
function Forme(mat, id) {
  return { mat, id, P: [], T: [] };
}
/* un tube le long d'un chemin, à pans */
function tuyau(mat, P, R, o = {}) {
  const F = Forme(mat, o.id || 20),
    n = o.n || 9,
    N = P.length;
  let u0 = null;
  for (let i = 0; i < N; i++) {
    const t = v3.n(v3.s(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)]));
    let u = u0 ? v3.n(v3.s(u0, v3.m(t, v3.d(u0, t)))) : v3.n(v3.x(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    u0 = u;
    const w = v3.x(t, u);
    for (let k = 0; k < n; k++) {
      const a = ((k + (o.tw || 0)) / n) * TAU,
        c = Math.cos(a) * R[i] * (o.ex || 1),
        s = Math.sin(a) * R[i] * (o.ey || 1);
      F.P.push(v3.a(P[i], v3.a(v3.m(u, c), v3.m(w, s))));
    }
  }
  for (let i = 0; i + 1 < N; i++)
    for (let k = 0; k < n; k++) {
      const a = i * n + k,
        b = i * n + ((k + 1) % n);
      F.T.push([a, b, a + n], [b, b + n, a + n]);
    }
  if (!o.ouvert) {
    for (const [i, s] of [
      [0, 1],
      [N - 1, -1],
    ]) {
      const c = F.P.length;
      F.P.push(P[i]);
      for (let k = 0; k < n; k++) {
        const a = i * n + k,
          b = i * n + ((k + 1) % n);
        F.T.push(s > 0 ? [c, b, a] : [c, a, b]);
      }
    }
  }
  F.sdf = p => {
    let d = 1e9;
    for (let i = 0; i + 1 < N; i++) d = Math.min(d, cone(p, P[i], P[i + 1], R[i], R[i + 1]));
    return d;
  };
  if (o.dur) F.dur = 1;
  return F;
}
/* une boîte aux arêtes cassées */
function pave(mat, c, A, B, D, a, b, d, o = {}) {
  const F = Forme(mat, o.id || 20),
    e = o.e ?? 0.18,
    pts = [];
  for (const z of [-1, 1])
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      for (const w of [0, 1, 2]) {
        pts.push(
          v3.a(
            c,
            v3.a(
              v3.m(A, x * (a - (w === 0 ? 0 : e))),
              v3.a(v3.m(B, y * (b - (w === 1 ? 0 : e))), v3.m(D, z * (d - (w === 2 ? 0 : e)))),
            ),
          ),
        );
      }
  F.P = pts;
  const I = (z, k, w) => (z ? 12 : 0) + k * 3 + w,
    q = (a, b, c, d) => F.T.push([a, b, c], [a, c, d]);
  const face = (...v) => {
    const m = v.reduce((s, i) => v3.a(s, pts[i]), [0, 0, 0]).map(x => x / v.length),
      n = v3.x(v3.s(pts[v[1]], pts[v[0]]), v3.s(pts[v[2]], pts[v[0]]));
    if (v3.d(n, v3.s(m, c)) < 0) v.reverse();
    for (let i = 1; i + 1 < v.length; i++) F.T.push([v[0], v[i], v[i + 1]]);
  };
  for (const z of [0, 1]) {
    face(I(z, 0, 2), I(z, 1, 2), I(z, 2, 2), I(z, 3, 2));
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4,
        w = k % 2 ? 0 : 1;
      face(I(z, k, 2), I(z, j, 2), I(z, j, w), I(z, k, w));
      face(I(z, k, 0), I(z, k, 1), I(z, k, 2));
    }
  }
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4,
      w = k % 2 ? 0 : 1;
    face(I(0, k, w), I(0, j, w), I(1, j, w), I(1, k, w));
    face(I(0, k, 0), I(0, k, 1), I(1, k, 1), I(1, k, 0));
  }
  F.dur = 1;
  F.sdf = p => {
    const r = v3.s(p, c),
      x = Math.abs(v3.d(r, A)) - a,
      y = Math.abs(v3.d(r, B)) - b,
      z = Math.abs(v3.d(r, D)) - d;
    return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0);
  };
  return F;
}
/* ── la main ── */
/* les proportions viennent d'une vraie main, relevée sur photo : 25 points pour une unité, le pli du poignet en 0 */
const OS = [
    { b: [2.4, 8.1, 0], l: [2.95, 1.85, 2.03], r: [0.95, 0.87, 0.81, 0.71], e: 12.7 },
    { b: [0.1, 8.5, 0.1], l: [3.35, 2.2, 2.3], r: [0.89, 0.84, 0.8, 0.69], e: 2.4 },
    { b: [-2.1, 8.2, 0.06], l: [3.25, 2.15, 2.3], r: [0.86, 0.8, 0.74, 0.64], e: -6 },
    { b: [-3.95, 7.3, -0.1], l: [2.75, 1.7, 2.05], r: [0.82, 0.74, 0.67, 0.55], e: -19.5 },
  ],
  POUCE = { b: [1.9, 1, 0.6], l: [4.75, 2.35, 2.45], r: [1.8, 1.17, 0.98, 0.74] };
const REPOS = [12, 16, 10];
const cadreDoigt = e => M3.rz(-rad(e)),
  cadrePouce = (d, n) => {
    const y = v3.n(d),
      z = v3.n(v3.s(n, v3.m(y, v3.d(n, y))));
    return M3.col(v3.x(y, z), y, z);
  };
/* une chaîne de trois phalanges : repère de base, trois flexions */
function chaine(o, R, A) {
  const J = [o.b],
    F = [];
  let p = o.b,
    a = 0;
  for (let k = 0; k < 3; k++) {
    a += rad(A[k]);
    const M = M3.mul(R, M3.rx(a));
    F.push([M, p]);
    p = v3.a(p, v3.m([M[1], M[4], M[7]], o.l[k] * (k === 2 ? 0.8 : 1)));
    J.push(p);
  }
  return { J, F };
}
const PO0 = { d: [0.72, 0.66, 0.24], n: [-0.55, 0.35, 0.76], a: [0, 14, 10] };
/* un doigt : un prisme à six pans, cassé à chaque jointure. Un pan est toujours tourné vers la paume, un autre vers le dos. */
const PANS_MAIN = () => (TAILLE < -0.34 ? 4 : TAILLE < 0.3 ? 6 : TAILLE < 0.65 ? 8 : 12),
  COTES_MAIN = {},
  SIX = () => {
    const n = PANS_MAIN();
    return (COTES_MAIN[n] ??= Array.from({ length: n }, (_, k) => {
      const a = Math.PI / 2 - Math.PI / n + ((k + 1) * TAU) / n;
      return [Math.cos(a), Math.sin(a)];
    }));
  };
/* une courbe qui passe par tous ses points, pour les mains plus rondes */
const cr1 = (a, b, c, d, t) =>
    [0, 1, 2].map(
      i =>
        0.5 *
        (2 * b[i] +
          (c[i] - a[i]) * t +
          (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
          (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t),
    ),
  affiner = L => {
    const k = TAILLE < 0.3 ? 1 : TAILLE < 0.65 ? 2 : 3;
    if (k < 2) return L;
    const n = L.length,
      R = [];
    for (let i = 0; i + 1 < n; i++)
      for (let u = 0; u < k; u++)
        R.push(
          u ? L[i].map((_, q) => cr1(L[Math.max(0, i - 1)][q], L[i][q], L[i + 1][q], L[Math.min(n - 1, i + 2)][q], u / k)) : L[i],
        );
    R.push(L[n - 1]);
    return R;
  },
  affinerTour = a => {
    const k = TAILLE < 0.3 ? 1 : TAILLE < 0.65 ? 2 : 3,
      n = a.length;
    if (k < 2) return a;
    const R = [];
    for (let i = 0; i < n; i++)
      for (let u = 0; u < k; u++) R.push(u ? cr1(a[(i + n - 1) % n], a[i], a[(i + 1) % n], a[(i + 2) % n], u / k) : a[i]);
    return R;
  };
function anneaux(mat, id, L) {
  L = affiner(L);
  const F = Forme(mat, id),
    n = L[0].length;
  /* la forme garde ses pans, mais l'ombre y glisse : son bord est une droite qui avance avec la lumière, jamais un pan entier qui bascule */ for (const a of L)
    F.P.push(...a);
  for (let i = 0; i + 1 < L.length; i++)
    for (let k = 0; k < n; k++) {
      const a = i * n + k,
        b = i * n + ((k + 1) % n);
      F.T.push([b, a, a + n], [b, a + n, b + n]);
    }
  const z = (L.length - 1) * n;
  for (let k = 1; k + 1 < n; k++) F.T.push([0, k, k + 1], [z, z + k + 1, z + k]);
  return F;
}
function doigtTaille(o, c, id, avant) {
  const X = [c.F[0][0][0], c.F[0][0][3], c.F[0][0][6]],
    ax = k => {
      const M = c.F[k][0];
      return [
        [M[1], M[4], M[7]],
        [M[2], M[5], M[8]],
      ];
    },
    an = (p, Z, r) => SIX().map(([a, b]) => v3.a(p, v3.a(v3.m(X, a * r), v3.m(Z, b * r * 0.94)))),
    L = [...avant];
  const [y0, z0] = ax(0),
    [y2, z2] = ax(2);
  if (!avant.length) L.push(an(v3.s(c.J[0], v3.m(y0, 1.2)), z0, o.r[0] * 0.9));
  L.push(an(c.J[0], z0, o.r[0]));
  for (let k = 1; k < 3; k++) {
    const a = ax(k - 1),
      b = ax(k);
    L.push(an(c.J[k], v3.n(v3.a(a[1], b[1])), o.r[k] * 1.02));
  }
  L.push(an(c.J[3], z2, o.r[3]));
  L.push(an(v3.a(c.J[3], v3.m(y2, o.r[3] * 0.72)), z2, o.r[3] * 0.56));
  /* l'ongle fait partie du doigt : on le dessine à plat sur le dos de la dernière phalange, il en épouse les pans */
  const peau = anneaux('peau', id, L),
    N = Forme('ongle', id),
    r = o.r[3],
    z3 = v3.m(z2, -1),
    pose = (u, v) => {
      const p = v3.a(c.J[3], v3.a(v3.m(X, u * r), v3.a(v3.m(y2, v * r), v3.m(z3, r * 3))));
      let best = 1e9;
      for (const T of peau.T) {
        const A = peau.P[T[0]],
          e1 = v3.s(peau.P[T[1]], A),
          e2 = v3.s(peau.P[T[2]], A),
          h = v3.x(z2, e2),
          dt = v3.d(e1, h);
        if (Math.abs(dt) < 1e-9) continue;
        const w = v3.s(p, A),
          a = v3.d(w, h) / dt;
        if (a < -1e-6 || a > 1 + 1e-6) continue;
        const q = v3.x(w, e1),
          b = v3.d(z2, q) / dt;
        if (b < -1e-6 || a + b > 1 + 1e-6) continue;
        const t = v3.d(e2, q) / dt;
        if (t > 0 && t < best) best = t;
      }
      return best > 1e8 ? null : v3.a(p, v3.m(z2, best - 0.018));
    },
    V = [
      [-0.95, 0.34],
      [-0.55, 0.44],
      [0, 0.42],
      [0.34, 0.34],
      [0.56, 0.16],
    ],
    K = [-1, -0.5, 0, 0.5, 1];
  for (const [v, l] of V) for (const k of K) N.P.push(pose(k * l, v));
  for (let i = 0; i + 1 < V.length; i++)
    for (let k = 0; k < 4; k++) {
      const a = i * 5 + k,
        b = a + 5;
      for (const T of [
        [a, b, a + 1],
        [a + 1, b, b + 1],
      ])
        if (T.every(q => N.P[q])) N.T.push(T);
    }
  N.P = N.P.map(p => p || [0, 0, 0]);
  /* au dos, chaque jointure a son pli */ const G = Forme('pli', id);
  G.dur = 1;
  for (let k = 1; k < 2; k++) {
    const A = ax(k - 1),
      b = ax(k),
      Z = v3.n(v3.a(A[1], b[1])),
      Y = v3.n(v3.a(A[0], b[0])),
      R = o.r[k],
      g = (u, v) =>
        v3.a(c.J[k], v3.a(v3.m(X, u * R), v3.a(v3.m(Y, v * R), v3.m(Z, -R * (0.959 * Math.cos(Math.PI / PANS_MAIN()) + 0.03))))),
      n = G.P.length;
    G.P.push(g(-0.4, 0.05), g(0, 0.13), g(0.4, 0.05), g(0, 0.03));
    G.T.push([n, n + 1, n + 2], [n, n + 2, n + 3]);
  }
  /* devant, chaque jointure se marque d'un trait */ for (let k = 1; k < 3; k++) {
    const A = ax(k - 1),
      b = ax(k),
      Z = v3.n(v3.a(A[1], b[1])),
      Y = v3.n(v3.a(A[0], b[0])),
      R = o.r[k],
      g = (u, v) =>
        v3.a(c.J[k], v3.a(v3.m(X, u * R), v3.a(v3.m(Y, v * R), v3.m(Z, R * (0.959 * Math.cos(Math.PI / PANS_MAIN()) + 0.03))))),
      n = G.P.length;
    G.P.push(g(-0.46, 0.02), g(0, 0.07), g(0.46, 0.02), g(0, -0.05));
    G.T.push([n, n + 2, n + 1], [n, n + 3, n + 2]);
  }
  return [peau, N, G];
}
/* la paume : une pièce taillée, plate devant, bombée derrière ; ses jointures suivent les doigts */
const PAUME = () => {
  const an = (l, r, f, b, y, ym = y, yl = y) => {
    const m = (l + r) / 2;
    return affinerTour([
      [r, y, 0],
      [r - 1, y, f],
      [m, ym, f + 0.05],
      [l + 1, yl, f],
      [l, yl, 0],
      [l + 1, yl, -b],
      [m, ym, -b - 0.25],
      [r - 1, y, -b],
    ]);
  };
  return anneaux('peau', 0, [
    an(-2.75, 2.75, 1.2, 1.25, -8),
    an(-2.8, 2.8, 1.25, 1.3, -1.4),
    an(-3.3, 3.3, 1.35, 1.35, 0.6),
    an(-4.1, 3.6, 1.35, 1.4, 3),
    an(-4.65, 3.48, 1.25, 1.3, 6),
    an(-4.78, 3.33, 1, 1.05, 8, 8.5, 7.35),
    /* le bout s'arrondit : la paume finit dans la peau entre les doigts */ an(-4.55, 3.15, 0.72, 0.78, 8.75, 9.2, 8.05),
    an(-4.25, 2.9, 0.3, 0.34, 9.15, 9.55, 8.4),
  ]);
};
/* ses plis : la ligne de vie, autour du pouce ; celle de tête ; celle de cœur */
const PLIS = [
  [
    [2, 6],
    [0.7, 5],
    [0.1, 3.7],
    [-0.05, 2.1],
    [0.3, 0.6],
  ],
  [
    [2.3, 6.7],
    [0.6, 6.55],
    [-1.3, 6.1],
    [-2.9, 5.5],
  ],
  [
    [-3.7, 6.7],
    [-2.2, 6.85],
    [-0.6, 7.2],
    [0.7, 7.9],
  ],
].map(L => {
  const F = Forme('pli', 0),
    n = L.length;
  F.dur = 1;
  L.forEach(([x, y], i) => {
    const a = L[Math.max(0, i - 1)],
      b = L[Math.min(n - 1, i + 1)],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      w = 0.13 * Math.sin(((i + 0.35) / (n - 0.3)) * Math.PI),
      u = (-(b[1] - a[1]) / d) * w,
      v = ((b[0] - a[0]) / d) * w,
      zf = (X, Y) =>
        (Y < 6 ? lp(1.35, 1.25, cl((Y - 3) / 3, 0, 1)) : lp(1.25, 1, cl((Y - 6) / 2.3, 0, 1))) +
        0.05 * (1 - Math.min(1, Math.abs(X) / 2.5)) +
        0.045;
    F.P.push([x + u, y + v, zf(x + u, y + v)], [x - u, y - v, zf(x - u, y - v)]);
  });
  for (let i = 0; i + 1 < n; i++) F.T.push([i * 2, i * 2 + 1, i * 2 + 2], [i * 2 + 1, i * 2 + 3, i * 2 + 2]);
  return F;
});
/* fermer les doigts sur ce qu'ils tiennent. s : 0 ouvert, 1 serré ; chaque phalange s'arrête au contact */
function fermer(o, R, ouvert, serre, s, sdf, jeu = 0.05) {
  const A = ouvert.slice(),
    pris = [0, 0, 0],
    N = 30;
  const touche = () => {
    const { J } = chaine(o, R, A);
    for (let k = 0; k < 3; k++)
      if (sdf)
        for (let i = k ? 0 : 2; i <= 6; i++) {
          const t = i / 6,
            p = v3.l(J[k], J[k + 1], t);
          if (sdf(p) < o.r[k] + (o.r[k + 1] - o.r[k]) * t - jeu) return k + 1;
        }
    return 0;
  };
  /* s'il touche déjà en s'ouvrant, il s'ouvre un peu plus */ const o0 = A.slice();
  for (let i = 1; i <= 20 && touche(); i++) for (let k = 0; k < 3; k++) A[k] = lp(o0[k], [-14, 2, 2][k], i / 20);
  ouvert = A.slice();
  for (let i = 1; i <= N * s; i++) {
    for (let k = 0; k < 3; k++) {
      if (pris[k]) continue;
      const v = A[k];
      A[k] = lp(ouvert[k], serre[k], i / N);
      const t = touche();
      if (t) {
        A[k] = v;
        for (let j = 0; j <= Math.min(k, 2); j++) pris[j] = 1;
      }
    }
    if (pris[2]) break;
  }
  return A;
}
/* la main entière : g.doigts [ouvert, serré, écart] par doigt ; g.pouce {d,n,ouvert,serre} */
const ECART = [0.93, 0.36, 0.05]; /* le pouce grand ouvert */
function mainPosee(g, objets) {
  const sdf = objets.length
      ? p => {
          let d = 1e9;
          for (const o of objets) d = Math.min(d, o.sdf(p));
          return d;
        }
      : null,
    C = OS.map((o, i) => {
      const [a, b, e, e2] = g.doigts[i],
        s = g.s ?? 1,
        F = x => {
          const R = cadreDoigt(x);
          return [R, fermer(o, R, a, b, s, sdf)];
        };
      let [R, A] = F(e);
      /* un doigt qui passe à côté se rapproche, jusqu'à toucher */ if (e2 != null && sdf) {
        const loin = (R, A) => {
          const { J } = chaine(o, R, A);
          let m = 1e9;
          for (let k = 1; k < 3; k++)
            for (let q = 0; q <= 6; q++)
              m = Math.min(m, sdf(v3.l(J[k], J[k + 1], q / 6)) - (o.r[k] + ((o.r[k + 1] - o.r[k]) * q) / 6));
          return m;
        };
        for (let u = 1; u <= 24 * s; u++) {
          const R2 = cadreDoigt(lp(e, e2, u / 24));
          if (loin(R2, A) < -0.03) break;
          R = R2;
        }
      }
      return chaine(o, R, A);
    }),
    p = g.pouce;
  /* le pouce se ferme en dernier : il se pose sur l'objet, ou sur les doigts. S'il n'a pas la place de passer, il s'écarte d'abord, juste ce qu'il faut. */
  const sp = q => {
      let d = sdf ? sdf(q) : 1e9;
      for (let i = 0; i < 4; i++) {
        const J = C[i].J,
          r = OS[i].r;
        for (let k = 0; k < 3; k++) d = Math.min(d, cone(q, J[k], J[k + 1], r[k], r[k + 1]));
      }
      return d;
    },
    libre = (R, A) => {
      const { J } = chaine(POUCE, R, A);
      let m = 1e9;
      for (let k = 0; k < 3; k++)
        for (let i = k ? 0 : 2; i <= 6; i++) {
          const t = i / 6;
          m = Math.min(m, sp(v3.l(J[k], J[k + 1], t)) - (POUCE.r[k] + (POUCE.r[k + 1] - POUCE.r[k]) * t));
        }
      return m;
    };
  let Rp,
    best = -1e9,
    R1;
  for (let i = 0; i <= 40; i++) {
    const R = cadrePouce(v3.l(p.d, ECART, i / 40), p.n),
      m = libre(R, p.ouvert);
    if (m > best) {
      best = m;
      R1 = R;
    }
    if (m > -0.02) {
      Rp = R;
      break;
    }
  }
  Rp ??= R1;
  C.push(chaine(POUCE, Rp, fermer(POUCE, Rp, p.ouvert, p.serre, p.s ?? g.s ?? 1, sp, 0.02)));
  const L = [PAUME(), ...PLIS];
  C.forEach((c, i) => {
    if (i < 4) L.push(...doigtTaille(OS[i], c, i + 1, []));
    else {
      /* le gras du pouce part du poignet */ const M = c.F[0][0],
        X = [M[0], M[3], M[6]],
        Z = [M[2], M[5], M[8]],
        an = (q, r) => SIX().map(([a, b]) => v3.a(q, v3.a(v3.m(X, a * r), v3.m(Z, b * r * 0.9))));
      L.push(...doigtTaille(POUCE, c, 5, [an([1.05, -1.3, 0.15], 0.95), an([1.5, -0.1, 0.4], 1.6)]));
    }
  });
  /* entre deux doigts, la peau fait un creux arrondi : un petit voile, tendu d'un doigt à l'autre */
  for (let i = 0; i < 3; i++) {
    const A = C[i],
      B = C[i + 1],
      ra = OS[i].r[0],
      rb = OS[i + 1].r[0],
      p = (c, o, t) => v3.l(c.J[0], c.J[1], t),
      X = c => {
        const M = c.F[0][0];
        return [M[0], M[3], M[6]];
      },
      Z = c => {
        const M = c.F[0][0];
        return [M[2], M[5], M[8]];
      },
      n = v3.n(v3.a(Z(A), Z(B))),
      F = Forme('peau', 0),
      N = 7,
      arc = [];
    /* le bord descend le long d'un doigt, passe au fond, remonte le long de l'autre */
    const a0 = v3.a(p(A, 0, 0.66), v3.m(X(A), -ra * 0.45)),
      a1 = v3.a(p(A, 0, 0.16), v3.m(X(A), -ra * 0.8)),
      b1 = v3.a(p(B, 0, 0.16), v3.m(X(B), rb * 0.8)),
      b0 = v3.a(p(B, 0, 0.66), v3.m(X(B), rb * 0.45)),
      f = v3.l(v3.l(A.J[0], B.J[0], 0.5), v3.l(A.J[1], B.J[1], 0.5), 0.1);
    for (let k = 0; k <= N; k++) {
      const t = k / N,
        q = (a, b, c, d) => {
          const u = 1 - t;
          return [0, 1, 2].map(j => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j]);
        };
      arc.push(q(a0, v3.l(a1, f, 0.35), v3.l(b1, f, 0.35), b0));
    }
    const O = v3.l(A.J[0], B.J[0], 0.5),
      L1 = N + 1,
      dos = v3.m(n, -1);
    /* devant, elle a la lumière de la paume ; derrière, celle du dos */ F.N = [];
    for (const [s, k] of [
      [0.62, 0.1],
      [0.02, 0],
      [-0.02, 0],
      [-0.62, 0.1],
    ])
      arc.forEach(q => {
        F.P.push(v3.a(v3.l(q, O, k), v3.m(n, s * Math.min(ra, rb))));
        F.N.push(s > 0 ? n : dos);
      });
    F.P.push(v3.a(O, v3.m(n, 0.75)), v3.a(O, v3.m(n, -0.75)));
    F.N.push(n, dos);
    for (let k = 0; k < N; k++)
      F.T.push(
        [k + 1, k, L1 + k],
        [k + 1, L1 + k, L1 + k + 1],
        [3 * L1 + k, 3 * L1 + k + 1, 2 * L1 + k],
        [3 * L1 + k + 1, 2 * L1 + k + 1, 2 * L1 + k],
        [4 * L1, k, k + 1],
        [4 * L1 + 1, 3 * L1 + k + 1, 3 * L1 + k],
      );
    L.push(F);
  }
  /* la peau entre le pouce et l'index : un voile tendu de l'un à l'autre, creusé au milieu. Il recule devant ce que la main tient. */
  {
    const J = C[4].J,
      A = [3.05, 7.2, 0],
      B = v3.l(J[0], J[1], 0.98),
      O = [1.3, 2.3, 0.2],
      m0 = v3.l(A, B, 0.5),
      n = v3.n(v3.x(v3.s(A, O), v3.s(B, O)));
    let k = 0.07;
    const arc = () =>
      [0, 0.2, 0.4, 0.6, 0.8, 1].map(t => {
        const p = v3.l(A, B, t);
        return v3.l(p, O, k * 4 * t * (1 - t));
      });
    if (sdf) while (k < 0.8 && arc().some(p => sdf(p) < 0.75)) k += 0.04;
    const P = arc(),
      F = Forme('peau', 0),
      e = [0.55, 0.58, 0.54, 0.52, 0.62, 0.8],
      N = P.length;
    /* devant, le bord, derrière ; et le fond dans la paume */ for (const [s, z] of [
      [1, 0.75],
      [0, 0],
      [-1, 0.75],
    ])
      P.forEach((p, i) => F.P.push(s ? v3.a(v3.l(p, O, 0.14), v3.m(n, s * e[i])) : p));
    F.P.push(v3.a(O, v3.m(n, 0.9)), v3.a(O, v3.m(n, -0.9)));
    for (let i = 0; i + 1 < N; i++) {
      F.T.push(
        [i, i + 1, N + i],
        [i + 1, N + i + 1, N + i],
        [N + i, N + i + 1, 2 * N + i],
        [N + i + 1, 2 * N + i + 1, 2 * N + i],
        [3 * N, i + 1, i],
        [3 * N + 1, 2 * N + i, 2 * N + i + 1],
      );
    }
    /* le bon côté dehors */ const a = F.P[F.T[8][0]],
      b = F.P[F.T[8][1]],
      c = F.P[F.T[8][2]],
      w = v3.d(v3.x(v3.s(b, a), v3.s(c, a)), n);
    if (F.T[8][0] === 3 * N ? w < 0 : w > 0) F.T.forEach(t => t.reverse());
    L.push(F);
  }
  if (g.manche !== 0)
    L.push(
      tuyau(
        'cire',
        [
          [0, -34, 0],
          [0, -12, 0],
          [0, -4.3, 0],
        ],
        [6.3, 5.2, 4.3],
        { n: 8, ex: 1, ey: 0.84, id: 30, tw: 0.5 },
      ),
      tuyau(
        'cire',
        [
          [0, -5.4, 0],
          [0, -5.1, 0],
          [0, -2.5, 0],
          [0, -2.2, 0],
        ],
        [4.3, 4.85, 4.7, 4.4],
        { n: 8, ex: 1, ey: 0.84, id: 31, tw: 0.5 },
      ),
      tuyau(
        'creux',
        [
          [0, -2.3, 0],
          [0, -2.1, 0],
        ],
        [4.1, 4.1],
        { n: 8, ex: 1, ey: 0.84, id: 32, tw: 0.5, dur: 1 },
      ),
    );
  return { L, C };
}
/* ═════════════ LES GESTES DES MAINS ═════════════ à chaque instant : la main, ce qu'elle touche, ce qu'il y a autour, et d'où on regarde */
const vueM = (y, p, r = 0) => M3.mul(M3.rz(r), M3.mul(M3.rx(p), M3.ry(y))),
  deplacer = (F, v) => {
    const s = F.sdf;
    F.P = F.P.map(p => v3.a(p, v));
    if (s) F.sdf = p => s(v3.s(p, v));
    return F;
  };
const D4 = (o, s, e = [9, 2.5, -4, -11]) => e.map(x => [o, s, x]);
/* la boîte d'allumettes dans sa main. pousse : le bout de son pouce entre dans l'étui et pousse le tiroir ; file : sur sa lancée, il sort de l'autre côté */
const BOITE = [-0.6, 7.9, 3.7]; // son milieu, dans le repère de la main
function boiteDAllumettes(pousse, file) {
  const s = -1.1 * pousse - 2.5 * file,
    A = v3.n([0.97, 0.24, 0]),
    D = v3.n([0, 0.1, 1]),
    B = v3.n(v3.x(D, A)),
    m = (M, x, y, z, a, b, d, id) =>
      pave(M, v3.a(BOITE, v3.a(v3.m(A, x), v3.a(v3.m(B, y), v3.m(D, z)))), A, B, D, a, b, d, { id, e: 0.05 });
  return {
    g: {
      s: 1,
      doigts: [
        [[22, 20, 10], [60, 60, 36], 7],
        [[20, 20, 10], [60, 60, 36], 2],
        [[24, 22, 10], [62, 62, 36], -3],
        [[30, 24, 12], [66, 62, 36], -9],
      ],
      pouce: { d: [0.8, 0.6, 0.16], n: [-0.78, 0.16, 0.26], ouvert: [11, 21, 55], serre: [13, 28, 76], s: pousse },
    },
    o: [
      /* l'étui : quatre parois. Le tiroir : un fond, quatre bords, et rien dedans */
      m('carton', 0, 0, 1.15, 4.6, 2.9, 0.1, 20),
      m('carton', 0, 0, -1.15, 4.6, 2.9, 0.1, 20),
      m('carton', 0, 2.8, 0, 4.6, 0.1, 1.2, 20),
      m('carton', 0, -2.8, 0, 4.6, 0.1, 1.2, 20),
      m('papier', s, 0, -0.95, 4.5, 2.6, 0.1, 21),
      m('papier', s, 2.55, 0, 4.5, 0.1, 1, 21),
      m('papier', s, -2.55, 0, 4.5, 0.1, 1, 21),
      m('papier', s + 4.4, 0, 0, 0.1, 2.6, 1, 21),
      m('papier', s - 4.4, 0, 0, 0.1, 2.6, 1, 21),
    ],
    deco: [
      m('papier', -0.4, 0, 1.27, 2.7, 1.75, 0.03, 22),
      m('cire', -0.4, 0.1, 1.31, 0.85, 1.05, 0.02, 23),
      m('bois', 0, 2.92, 0, 4.3, 0.02, 0.85, 24),
    ],
  };
}
const GESTES = [
  {
    nom: 'La main ouverte',
    echelle: 7,
    pose(t) {
      const w = Math.sin(t * 1.2) * 2.5;
      return {
        g: {
          s: 0,
          doigts: [
            [[6 + w, 9, 5], [6, 9, 5], 12.7],
            [[4 + w, 8, 5], [4, 8, 5], 2.4],
            [[6 + w, 10, 6], [6, 10, 6], -6],
            [[8 + w, 12, 7], [8, 12, 7], -19.5],
          ],
          pouce: { d: [0.55, 0.83, 0.16], n: [-0.72, 0.42, 0.55], ouvert: [0, 9 + w, 3], serre: [0, 9, 3] },
        },
        R: vueM(-0.35 + 3.35 * ease(Math.sin(t * 0.5) * 1.5 + 0.5), -0.18, -0.12),
        Rmanche: vueM(0.2, -0.18, -0.12), // le poignet tourne dans la manche ; la manche, elle, ne tourne pas
        c: [0, 4, 0],
      };
    },
  },
  {
    nom: 'Elle ramasse le bâton',
    echelle: 7.4,
    pose(t) {
      const s = ease((Math.sin(t * 1.1) + 1) * 0.7),
        q = lp(2.6, 0, ease(s * 1.4)),
        B = tuyau(
          'bois',
          [
            [-17, 7.3, 3.3 + q],
            [-9, 6.8, 3.05 + q],
            [-3, 6.6, 2.95 + q],
            [3, 6.5, 2.95 + q],
            [8, 6.3, 3.05 + q],
            [15, 6.9, 3 + q],
          ],
          [0.9, 1.08, 1.2, 1.22, 1.12, 0.75],
          { n: 7, id: 20 },
        );
      B.mats = B.T.map((_, i) => (i >= B.T.length - 14 ? 'coupe' : 'bois'));
      return {
        g: {
          s,
          doigts: D4([22, 14, 8], [92, 104, 72]),
          pouce: { d: [0.46, 0.66, 0.6], n: [-0.86, 0.12, -0.3], ouvert: [-22, 0, 4], serre: [42, 58, 46] },
        },
        o: [B],
        R: M3.mul(M3.rz(1.25), vueM(0.55, -0.25)),
        c: [0, 3, 1.5],
      };
    },
  },
  {
    nom: 'La boîte d’allumettes, vide',
    echelle: 7.6,
    pose(t) {
      const k = Math.sin(t * 0.9) * 1.6 + 0.5;
      return { ...boiteDAllumettes(ease(k * 2), ease(k * 1.4 - 0.35)), R: vueM(0.3, -0.55, 0.5), c: [0, 4.4, 2] };
    },
  },
  {
    nom: 'L’anse de la lanterne',
    echelle: 4.7,
    pose(t) {
      const w = Math.sin(t * 1.6) * 0.1,
        y0 = 9.5,
        z0 = 3.05,
        q = (x, y, z = 0) => [x + (y - y0) * Math.sin(w), y0 + (y - y0) * Math.cos(w), z0 + z],
        an = tuyau(
          'fer',
          [
            q(-8.2, 22.7),
            q(-9.2, 19),
            q(-9.3, 14.5),
            q(-8.6, 11.3),
            q(-7.1, y0),
            q(5.9, y0),
            q(8, 11.1),
            q(9.5, 14.5),
            q(9.7, 19),
            q(8.7, 22.7),
          ],
          [0.42, 0.4, 0.4, 0.42, 0.46, 0.46, 0.42, 0.4, 0.4, 0.42],
          { n: 6, id: 20 },
        ),
        cy = (m, a, b, r0, r1, i, n = 8) => tuyau(m, [q(0.25, a), q(0.25, b)], [r0, r1], { n, id: i, dur: 1, tw: 0.5 }),
        L = [
          cy('fer', 20, 21.5, 2.2, 4.5, 21),
          cy('fer', 21.5, 23.5, 6, 8.6, 22),
          cy('fer', 23.5, 24.3, 8.9, 8.9, 22),
          cy('verre', 24.3, 36, 6.9, 6.9, 23),
          cy('fer', 36, 37.5, 8.6, 8.6, 24),
        ];
      for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + 0.785;
        L.push(
          tuyau(
            'fer',
            [q(0.25 + Math.cos(a) * 7.3, 24, Math.sin(a) * 7.3), q(0.25 + Math.cos(a) * 7.3, 36.2, Math.sin(a) * 7.3)],
            [0.45, 0.45],
            { n: 5, id: 25 + k },
          ),
        );
      }
      return {
        g: {
          s: 1,
          doigts: D4([42, 40, 20], [80, 112, 80], [3, 1, -1.5, -4]),
          pouce: { d: [0.42, 0.66, 0.62], n: [-0.88, 0.1, -0.3], ouvert: [-18, 0, 0], serre: [50, 66, 50] },
        },
        o: [an],
        deco: L,
        feu: [0.25, 30],
        R: M3.mul(M3.rz(Math.PI + 0.02), vueM(0.55, 0.1)),
        c: [0, 13, 1],
      };
    },
  },
  {
    nom: 'Elle protège la flamme',
    echelle: 7,
    pose(t) {
      const v = Math.sin(t * 7) * 0.5 + Math.sin(t * 11.3) * 0.3,
        c = [-1, 0, 8.6],
        fl = (m, h, r, i) =>
          tuyau(
            m,
            [
              v3.a(c, [0, 5.9, 0]),
              v3.a(c, [0.1 * v, 5.9 + h * 0.3, 0]),
              v3.a(c, [0.45 * v, 5.9 + h * 0.65, 0]),
              v3.a(c, [1.1 * v, 5.9 + h, 0]),
            ],
            [r * 0.55, r, r * 0.62, 0.04],
            { n: 7, id: i, dur: 1 },
          );
      const L = [
        tuyau('cireb', [v3.a(c, [0, -14, 0]), v3.a(c, [0, 3.8, 0]), v3.a(c, [0, 4.4, 0])], [2.3, 2.1, 1.5], { n: 9, id: 20 }),
        tuyau('creux', [v3.a(c, [0, 4.3, 0]), v3.a(c, [0.15 * v, 5.9, 0])], [0.16, 0.14], { n: 5, id: 21 }),
        fl('feu', 6.4, 1.55, 22),
      ];
      /* deux flammes plus petites, au cœur de la première : on les voit à travers, de quelque côté qu'on regarde */
      for (const [m, h, r, z] of [
        ['feu2', 4.3, 1.05, 2],
        ['feu3', 2.5, 0.6, 3.5],
      ])
        L.push({ ...fl(m, h, r, 22), versNous: z });
      const w = Math.sin(t * 1.1) * 2;
      return {
        g: {
          s: 0,
          doigts: [
            [[22 + w, 26, 16], [0, 0, 0], 4],
            [[20 + w, 26, 16], [0, 0, 0], 1.5],
            [[22 + w, 27, 16], [0, 0, 0], -1.5],
            [[27 + w, 29, 17], [0, 0, 0], -5],
          ],
          pouce: { d: [0.5, 0.72, 0.48], n: [-0.75, 0.3, 0.3], ouvert: [4, 14, 10], serre: [0, 0, 0] },
        },
        deco: L,
        R: vueM(-1.05, -0.12, 0.02),
        c: [0, 4, 4],
        feu: v3.a(c, [0, 8.5, 0]),
      };
    },
  },
  {
    nom: 'Elle visse l’ampoule',
    echelle: 7.6,
    pose(t) {
      const a = t * 1.3,
        k = (a / TAU) % 1,
        s = k < 0.62 ? 1 : 1 - ease(Math.min(1, (k - 0.62) / 0.1)) * (1 - ease(Math.max(0, (k - 0.88) / 0.12))),
        tour = k < 0.62 ? lp(-0.75, 0.75, ease(k / 0.62)) : lp(0.75, -0.75, ease((k - 0.66) / 0.26)),
        c = [0.5, 9.7, 5],
        y = [0.05, 0.96, 0.2],
        q = (d, u = 0) => v3.a(c, v3.m(v3.n(y), d)),
        V = tuyau('verre', [q(-3.3), q(-2.7), q(-1.2), q(0.7), q(2.4), q(3.9), q(5)], [0.5, 1.9, 3.2, 3.55, 2.95, 1.7, 1.55], {
          n: 12,
          id: 20,
        });
      const L = [];
      for (let i = 0; i < 5; i++)
        L.push(tuyau('laiton', [q(5 + i * 0.62), q(5.3 + i * 0.62), q(5.62 + i * 0.62)], [1.5, 1.72, 1.5], { n: 10, id: 21 }));
      L.push(tuyau('fer', [q(7.9), q(8), q(16)], [2.1, 3.3, 3.5], { n: 9, id: 22 }));
      return {
        g: {
          s,
          doigts: [
            [[14, 20, 12], [60, 58, 34], 15],
            [[12, 20, 12], [60, 58, 34], 4],
            [[14, 22, 12], [62, 58, 34], -7],
            [[14, 24, 14], [46, 46, 34], -19, 12],
          ],
          pouce: { d: [0.6, 0.72, 0.48], n: [-0.66, 0.1, 0.55], ouvert: [-14, 4, 2], serre: [40, 44, 36] },
        },
        o: [V],
        deco: L,
        Rm: tour,
        axe: [c, v3.n(y)],
        R: vueM(0.45, 0.1, 0.0),
        c: [0, 6, 2],
      };
    },
  },
  {
    nom: 'Elle tourne la manivelle',
    echelle: 4.6,
    pose(t) {
      const a = t * 1.5,
        B = tuyau(
          'bois',
          [
            [-6, 6.5, 3],
            [-5.5, 6.5, 3],
            [0, 6.5, 3],
            [5.2, 6.5, 3],
            [5.7, 6.5, 3],
          ],
          [1.1, 1.4, 1.5, 1.4, 1.1],
          { n: 9, id: 20 },
        ),
        ax = [8.2, 6.5, 3],
        e = [0, Math.cos(a), Math.sin(a)],
        b = v3.a(ax, v3.m(e, 13)),
        L = [
          tuyau(
            'fer',
            [
              [5.6, 6.5, 3],
              [8.6, 6.5, 3],
            ],
            [0.75, 0.75],
            { n: 7, id: 21 },
          ),
          tuyau('fer', [ax, b], [1.25, 1.5], { n: 7, id: 22 }),
          tuyau('fer', [v3.a(b, [-1, 0, 0]), v3.a(b, [9, 0, 0])], [1.9, 1.9], { n: 8, id: 23 }),
          tuyau('laiton', [v3.a(b, [-1.5, 0, 0]), v3.a(b, [-0.9, 0, 0])], [1.3, 1.5], { n: 6, id: 24, dur: 1 }),
        ];
      return {
        g: {
          s: 1,
          doigts: D4([24, 16, 8], [92, 104, 72], [5, 1, -3, -7]),
          pouce: { d: [0.44, 0.66, 0.62], n: [-0.88, 0.1, -0.28], ouvert: [-20, 0, 4], serre: [46, 60, 48] },
        },
        o: [B],
        deco: L,
        suit: v3.m(e, -13),
        R: M3.mul(M3.rz(0.05), vueM(-1.15, -0.18)),
        c: b,
      };
    },
  },
];
/* une image : tout est dessiné d'un coup par la carte graphique, puis posé dans le tableau */
/* une main seule, posée dans une image. pose : ses doigts · R : d'où on la voit · tenue : la manche · teinte : la lumière de la scène.
   Elle ne bouge pas : on la peint une fois par taille et par lumière, et on la garde. */
const mainsPeintes = new Map();
function uneMain(g, { cle, pose, R, x, y, s, a = 0, sens = 1, tenue = 'cire', teinte = null, soleil = [-0.5, 0.62, 0.6] }) {
  const M = g.getTransform(),
    z = Math.min(12, Math.hypot(M.a, M.b)),
    w = 24,
    h = 66,
    k = [cle, tenue, Math.round(z * s * 4), teinte ? teinte('#eebb99') : ''].join();
  let c = mainsPeintes.get(k);
  if (!c) {
    const habit = F => (F.mat !== 'cire' || tenue === 'cire' ? F : { ...F, mat: F.id === 31 ? 'revers' : 'chemise' }),
      tons = teinte ? Object.fromEntries(MATS.map(m => [m, TONS[m].map(teinte)])) : TONS,
      e = z * s,
      img = Aplat.dessiner(mainPosee(pose, []).L.map(habit), {
        R,
        centre: [0, 0, 0],
        echelle: e,
        w: w * e,
        h: h * e,
        ss: 2,
        tons,
        soleil,
        rayon: 34,
        trait: Math.max(1, e * 0.08),
        bord: Math.max(1, e * 0.14),
        seuil: [2, 0.12],
      });
    if (!img) return;
    c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    if (mainsPeintes.size > 24) mainsPeintes.clear();
    mainsPeintes.set(k, c);
  }
  g.save();
  g.translate(x, y);
  if (a) g.rotate(a);
  g.scale(sens * s, s);
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, -w / 2, -h / 2, w, h);
  g.restore();
}
function planche(gi, t, vw, vh, rot = [0, 0], tenue = 'cire') {
  const e = GESTES[gi];
  if (e.dessin) {
    e.dessin(G, t, vw, vh, rot);
    return;
  }
  const p = e.pose(t),
    o = p.o || [],
    m = mainPosee(p.g, o);
  let L = m.L;
  /* la main tourne autour de ce qu'elle visse */ if (p.Rm) {
    const [c, y] = p.axe,
      k = p.Rm,
      cs = Math.cos(k),
      sn = Math.sin(k),
      r = q => {
        const u = v3.s(q, c),
          d = v3.d(u, y);
        return v3.a(c, v3.a(v3.a(v3.m(u, cs), v3.m(v3.x(y, u), sn)), v3.m(y, d * (1 - cs))));
      };
    L = L.map(F => ({ ...F, P: F.P.map(r) }));
  }
  /* la manche garde son sens pendant que le poignet tourne dedans */ if (p.Rmanche) {
    const M = M3.mul(M3.t(p.R), p.Rmanche),
      r = q => v3.a(p.c, M3.v(M, v3.s(q, p.c)));
    L = L.map(F => (F.id >= 30 ? { ...F, P: F.P.map(r) } : F));
  }
  const R = M3.mul(M3.mul(M3.rx(rot[1]), M3.ry(rot[0])), p.R),
    k = (e.echelle * vh) / 200,
    z = G.getTransform().a;
  rect('#222233', 0, 0, vw, vh);
  for (let i = 0; i < 8; i++) rect('#110022', vw * (0.06 + i / 8), 0, vw * 0.004, vh);
  const deco = (p.deco || []).map(F =>
    F.versNous ? { ...F, P: F.P.map(q => v3.a(q, v3.m([R[6], R[7], R[8]], F.versNous))) } : F,
  );
  if (tenue !== 'cire') L = L.map(F => (F.mat !== 'cire' ? F : { ...F, mat: F.id === 31 ? 'revers' : 'chemise' }));
  const c = Aplat.dessiner([...L, ...o, ...deco], {
    R,
    centre: p.c,
    echelle: k,
    w: vw,
    h: vh,
    ss: Math.min(8, z * 1.5),
    tons: TONS,
    soleil: p.soleil,
    feu: p.feu && p.feu.length === 3 ? M3.v(R, p.feu) : null,
    rayon: 34,
    trait: 0.55,
    bord: 1.1,
    seuil: [2, 0.12],
  });
  if (c) G.drawImage(c, 0, 0, vw, vh);
  else {
    G.fillStyle = '#8fa3bd';
    G.font = '8px sans-serif';
    G.fillText('Cette page a besoin de WebGL 2 pour les mains.', 20, vh / 2);
  }
}
