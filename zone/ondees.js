/* ═════════════ HUIT ALLURES POUR L'ONDÉE ═════════════ des essais, tant que Rémy n'a pas choisi.
   Elle vit toujours pareil (voir moteur/ennemis-eau.js) : une flaque qui dort, une lumière qui passe, elle se lève et la suit. Seul le dessin change.
   Chacune reçoit : son pied (x, y), sa demi-longueur l, sa hauteur H, son sens, k (0 elle dort, 1 elle est debout), t (le temps), vers (la lumière), pres (1 : elle y touche presque), r et P (celui qui peint, et Doriane) */
const { PI, sin, cos, abs, max, min, hypot, sqrt } = Math;
const EAU = '#1b6076',
  CLAIR = '#24788a',
  CLAIR2 = '#2f909c',
  CREUX = '#123f58',
  BORD = '#5fc6cc',
  VIF = '#c4f3e6',
  GOUTTE = '#7fdcd8';
const suite = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
const melange = (a, b, k) => [lp(a[0], b[0], k), lp(a[1], b[1], k)];
/* le bord qui prend la lumière, le même que celui de toutes les eaux */
const bord = (L, e = 1, c = BORD) =>
  L.forEach((p, i) => {
    const w = (0.3 + 0.7 * sin((PI * i) / L.length)) * e;
    if (i) limb(c, ...L[i - 1], w, ...p, w);
  });
/* un ruban, d'épaisseur w(q) */
const ruban = (L, w, c, a = 1) => {
  const g = [],
    d = [];
  L.forEach(([x, y], i) => {
    const [p, q] = [L[max(0, i - 1)], L[min(L.length - 1, i + 1)]],
      [u, v] = [q[0] - p[0], q[1] - p[1]],
      n = hypot(u, v) || 1,
      e = w(i / (L.length - 1)) / 2;
    g.push([x - (v / n) * e, y + (u / n) * e]);
    d.unshift([x + (v / n) * e, y - (u / n) * e]);
  });
  poly(c, [...g, ...d].flat(), a);
  return { g, d: d.reverse() };
};
/* le repère de la bête : u vers la lumière, v vers le haut */
const repere =
  ({ x, y, sens }) =>
  ([u, v]) => [x + u * sens, y - v];
/* la lumière, dans ce repère */
const cible = ({ x, y, sens, vers, l, H }) => (vers ? [(vers[0] - x) * (sens || 1), y - vers[1]] : [l * 1.6, H * 0.5]);
/* ce qui reste au sol : la flaque d'où elle sort */
function flaque(o, large = 1.15) {
  const { x, y, l, t } = o,
    L = suite(16, q => {
      const u = q * 2 - 1;
      return [x + u * l * large, y - 2.5 * sqrt(1 - u * u) * (1 + 0.12 * sin(t * 2.2 + u * 6))];
    });
  poly(EAU, [...L.flat(), x + l * large, y + 0.6, x - l * large, y + 0.6]);
  bord(L, 0.9);
}
/* quelques gouttes, d'ici à là-bas ; chacune tombe */
const gouttes = (n, t, k, f) => {
  for (let i = 0; i < n; i++) {
    const q = (t * 0.7 + i * 0.37) % 1,
      [x, y] = f(i, (i * 0.618) % 1);
    poly(
      GOUTTE,
      [x - 0.8, y + q * q * 14, x, y + q * q * 14 - 1.9, x + 0.8, y + q * q * 14, x, y + q * q * 14 + 1.1],
      k * (1 - q),
    );
  }
};

/* 1. LA GRIFFE : la vague, mais sa lèvre a des doigts d'écume, qui se referment */
const DOS = [
  [-1.2, 0],
  [-0.9, 0.08],
  [-0.62, 0.3],
  [-0.4, 0.62],
  [-0.12, 0.92],
  [0.2, 1.06],
  [0.5, 1.02],
  [0.66, 0.88],
  [0.52, 0.86],
  [0.3, 0.76],
  [0.2, 0.52],
  [0.26, 0.26],
  [0.5, 0.08],
  [0.84, 0],
];
function griffe(o) {
  const { l, H, k, t, pres } = o,
    en = repere(o),
    ou = ([u, v]) => en([u * l + k * v * (3 * sin(t * 2.2 - v * 3) + 2), v * H * k]);
  flaque(o);
  if (k < 0.06) return;
  const L = arrondie(DOS, 4),
    B = L.map(ou);
  poly(EAU, B.flat());
  for (const [a, b, c] of [
    [0.86, 0.72, CLAIR],
    [0.6, 0.48, CLAIR2],
  ]) {
    const M = L.slice(4, 27);
    poly(c, [...M.map(([u, v]) => ou([u * a, v * a])), ...M.toReversed().map(([u, v]) => ou([u * b + 0.02, v * b]))].flat(), k);
  }
  poly(
    CREUX,
    arrondie(
      [
        [0.56, 0.82],
        [0.36, 0.74],
        [0.25, 0.5],
        [0.1, 0.56],
        [0.16, 0.84],
        [0.42, 0.93],
      ],
      3,
    )
      .map(ou)
      .flat(),
    0.75,
  );
  bord(B.slice(3, 32), 1.15);
  /* les doigts, du plus haut au plus bas : ils s'ouvrent, puis se ferment */
  const ferme = 0.5 + 0.5 * pres + 0.16 * sin(t * 2.6);
  for (let i = 0; i < 5; i++) {
    const [u, v] = [
      [0.12, 1.05],
      [0.34, 1.06],
      [0.52, 1],
      [0.62, 0.9],
      [0.54, 0.83],
    ][i];
    let [a, b] = [u * l, v * H],
      z = 0.35 - i * 0.24;
    const D = [[a, b]];
    for (let j = 0; j < 4; j++) {
      a += cos(z) * (3 - i * 0.18);
      b += sin(z) * (3 - i * 0.18);
      z -= ferme * 0.62;
      D.push([a, b]);
    }
    ruban(
      D.map(([p, q]) => ou([p / l, q / H])),
      q => 3 * (1 - q) + 0.3,
      i % 2 ? VIF : BORD,
      min(1, k * 1.4 - 0.4),
    );
  }
  gouttes(4, t, k, (i, h) => ou([0.7 + 0.3 * h, 0.72]));
}

/* 2. LE VOILE : une nappe mince, dressée comme un drap. Une capuche, personne dedans. */
function voile(o) {
  const { l, H, k, t, pres } = o,
    en = repere(o),
    vent = v => 2.4 * sin(t * 1.7 - v * 3.2) * (1 - v * 0.6),
    ou = ([u, v]) => en([u * l * lp(1, 0.86, v) + vent(v) * k + pres * v * 5, v * H * 1.1 * k]);
  flaque(o, 1.05);
  if (k < 0.06) return;
  const dehors = arrondie(
      [
        [-1.05, 0],
        [-0.72, 0.16],
        [-0.56, 0.44],
        [-0.5, 0.7],
        [-0.36, 0.93],
        [-0.04, 1.04],
        [0.3, 0.98],
        [0.52, 0.82],
        [0.44, 0.68],
        [0.34, 0.6],
        [0.42, 0.4],
        [0.56, 0.18],
        [0.86, 0],
      ],
      4,
    ),
    B = dehors.map(ou);
  poly(EAU, B.flat(), 0.86);
  /* les plis du drap, qui tombent de la capuche jusqu'au sol */
  for (const [a, b, c, d] of [
    [-0.42, -0.84, 0.86, 0.1],
    [-0.22, -0.46, 0.8, 0.12],
    [0, -0.1, 0.56, 0.12],
  ]) {
    const M = suite(7, q => [lp(a, b, q ** 1.4), c * (1 - q)]);
    poly(CLAIR, [...M.map(ou), ...M.toReversed().map(([u, v]) => ou([u + d * (1 - v * 0.6), v]))].flat(), 0.8);
  }
  /* sous la capuche, rien : l'eau sombre */
  poly(
    CREUX,
    arrondie(
      [
        [0.42, 0.7],
        [0.45, 0.83],
        [0.28, 0.92],
        [0.06, 0.86],
        [0, 0.7],
        [0.12, 0.58],
        [0.3, 0.6],
        [0.42, 0.7],
      ],
      3,
    )
      .map(ou)
      .flat(),
  );
  /* le devant s'ouvre un peu, et une manche se tend vers la flamme */
  poly(
    CREUX,
    [
      [0.3, 0.52],
      [0.36, 0.34],
      [0.5, 0.1],
      [0.3, 0.04],
      [0.2, 0.3],
    ]
      .map(ou)
      .flat(),
    0.6,
  );
  const z = 0.35 + 0.65 * pres,
    M = arrondie(
      [
        [0.1, 0.5],
        [0.5 * z + 0.2, 0.5 + 0.04 * sin(t * 2)],
        [0.9 * z + 0.2, 0.5 + 0.05 * sin(t * 2 + 1)],
        [1.2 * z + 0.2, 0.4 + 0.05 * sin(t * 2 + 1)],
        [1.34 * z + 0.2, 0.26 + 0.06 * sin(t * 2 + 0.4)],
      ],
      4,
    ).map(ou),
    S = ruban(M, q => 3.4 * (1 - q) + 6.4 * sin(PI * q ** 1.2) ** 0.8 + 0.2, CLAIR2, 0.95);
  bord(S.d, 0.6);
  bord(B.slice(4, 34), 1.05);
}

/* 3. LE COU : un oiseau sans pattes. Elle n'éteint pas la flamme : elle se penche, et elle la boit. */
function cou(o) {
  const { l, H, k, t, pres } = o,
    en = repere(o),
    [cx, cy] = cible(o);
  flaque(o);
  if (k < 0.06) return;
  const boit = pres * pres,
    tete = melange([l * 0.5 + 1.6 * sin(t * 1.3), H * 1.12], [cx - 9, cy + 5], boit * 0.92),
    /* droit, il ondule ; quand elle boit, il fait un grand arc au-dessus de la flamme */
    N = arrondie(
      [
        [-l * 0.5, 2],
        [-l * lp(0.42, 0.4, boit), H * 0.3],
        [-l * lp(0.02, 0.24, boit), H * lp(0.52, 0.62, boit)],
        [lp(-l * 0.1, -l * 0.02, boit), H * lp(0.86, 0.9, boit)],
        [lp(l * 0.16, (tete[0] + l * 0.1) / 2, boit), H * lp(1.14, 1.02, boit)],
        [lp(l * 0.34, tete[0] - 1.5, boit), lp(H * 1.17, (tete[1] + H) / 2 + 2, boit)],
        tete,
      ].map(([a, b]) => [a, b * k]),
      6,
    ).map(en);
  /* le corps : une aile repliée, trois longues plumes d'eau */
  const aile = (a, c, h) => {
    const A = arrondie(
      [
        [l * 0.36, 1],
        [l * 0.24, H * 0.36 * h],
        [-l * 0.2, H * 0.5 * h],
        [-l * 0.8, H * 0.3 * h + 1.4 * sin(t * 1.8 + a)],
        [-l * (1.2 + a), H * 0.12 * h + 1.6 * sin(t * 1.8 + a)],
        [-l * 0.7, 0.5],
      ].map(([u, v]) => [u, v * k]),
      4,
    ).map(en);
    poly(c, A.flat());
    return A;
  };
  const A = aile(0.3, EAU, 1.16);
  aile(0.14, CLAIR, 0.82);
  aile(0, CLAIR2, 0.5);
  bord(A.slice(3, 17), 0.95);
  const R = ruban(N, q => lp(11, 4.2, q ** 0.7) * lp(0.5, 1, k), EAU);
  ruban(
    N.map(([a, b]) => [a - 0.7 * o.sens, b]),
    q => lp(4.6, 1.3, q),
    CLAIR2,
    0.85,
  );
  bord(o.sens > 0 ? R.d : R.g, 1);
  /* la tête, et le bec qui cherche la flamme */
  const z = lp(-0.22, Math.atan2(cy - tete[1], cx - tete[0]), max(0.35, boit)),
    pt = (u, v) => en([tete[0] + u * cos(z) - v * sin(z), (tete[1] + u * sin(z) + v * cos(z)) * k]);
  poly(
    EAU,
    arrondie(
      [
        [-4.4, 0.4],
        [-2.6, 2.9],
        [0.6, 3],
        [3, 1.4],
        [3, -1.2],
        [0, -2.5],
        [-3.2, -2],
        [-4.4, 0.4],
      ],
      3,
    ).flatMap(([u, v]) => pt(u, v)),
  );
  poly(BORD, [pt(2.4, 1.6), pt(12.4, -0.6), pt(2.4, -0.1)].flat());
  poly(CLAIR2, [pt(2.4, -0.1), pt(11.4, -0.8), pt(2.2, -1.5)].flat());
  bord([pt(-4.2, 1), pt(-2.4, 2.9), pt(0.6, 3), pt(3, 1.6)], 0.9);
  disc(VIF, ...pt(0.9, 0.9), 0.75, 0.75, 8);
  if (boit > 0.4) gouttes(3, t, boit, (i, h) => pt(8 + 3 * h, -1.4));
}

/* 4. LA GOUTTE : une seule, énorme, qui avance par petits bonds. On voit la flamme s'éteindre dedans. */
function goutte(o) {
  const { l, H, k, t, pres } = o,
    en = repere(o),
    bond = abs(sin(t * 4.2)) ** 0.8 * k * (1 - pres * 0.7),
    haut = bond * 4.4,
    e = lp(1.12, 0.92, bond), // elle s'écrase en touchant le sol, elle s'étire en l'air
    z = lp(0.35, 1, k), // en se levant, elle grossit d'un bloc
    r = H * 0.44 * z;
  flaque(o, lp(1.15, 0.72, k) * lp(1, 0.86, bond));
  if (k < 0.06) return;
  const pointe = [(-l * 0.34 * (1 - pres) - 2 * sin(t * 4.2)) * z, H * 1.2 * z],
    T1 = arrondie(
      [
        [-r * 0.62 * e, 0.6],
        [-r * 1.02 * e, r * 0.5],
        [-r * 0.98 * e, r * 1.06],
        [-r * 0.52, r * 1.72],
        [lp(-r * 0.12, pointe[0], 0.5), H * 0.96 * z],
        pointe,
        [lp(r * 0.14, pointe[0], 0.5), H * 0.95 * z],
        [r * 0.5, r * 1.7],
        [r * 0.98 * e, r * 1.06],
        [r * 1.02 * e, r * 0.5],
        [r * 0.62 * e, 0.6],
      ].map(([a, b]) => [a, b / e + haut]),
      5,
    ).map(en);
  poly(EAU, T1.flat(), 0.9);
  const dans = (f, u, v, c, a) =>
    poly(c, suite(18, q => en([r * u + cos(q * 2 * PI) * r * f * e, r * v + (sin(q * 2 * PI) * r * f) / e + haut])).flat(), a);
  dans(0.8, 0.04, 0.88, CLAIR, 0.85);
  dans(0.52, 0.12, 0.8, CLAIR2, 0.8);
  /* des bulles montent, tranquilles */
  for (let i = 0; i < 4; i++) {
    const q = (t * 0.35 + i * 0.27) % 1;
    disc(
      BORD,
      ...en([r * (0.5 * ((i * 0.618) % 1) - 0.3) + sin(q * 9 + i), r * 0.3 + q * r * 1.5 + haut]),
      0.5 + 0.5 * ((i * 0.38) % 1),
      undefined,
      7,
    );
  }
  /* un long reflet, du côté du ciel */
  poly(
    VIF,
    [
      ...suite(8, q => en([cos(lp(2.5, 3.7, q)) * r * 0.82 * e, r * 0.92 + sin(lp(2.5, 3.7, q)) * r * 0.8 + haut])),
      ...suite(8, q =>
        en([cos(lp(3.7, 2.5, q)) * r * (0.82 - 0.14 * sin(q * PI)) * e, r * 0.92 + sin(lp(3.7, 2.5, q)) * r * 0.8 + haut]),
      ),
    ].flat(),
    0.8,
  );
  bord(T1.slice(4, 26), 1.1);
  bord(T1.slice(25, 47), 1);
}

/* 5. LE CHIEN : il ne veut que jouer. Il trotte jusqu'à la lumière, remue la queue, et lui donne un coup de langue. */
function chien(o) {
  const { l, H, k, t, pres, x } = o,
    en = repere(o),
    s = (H / 34) * 1.06,
    ou = ([u, v]) => en([u * s, v * s * k]);
  flaque(o, lp(1.15, 0.95, k));
  if (k < 0.06) return;
  const pas = x * 0.2,
    assis = pres * 0.6,
    respire = 0.4 * sin(t * 3);
  /* les pattes : deux derrière, deux devant ; chaque appui laisse un rond dans la flaque */
  const patte = (u, v, p, c) => {
    const b = sin(pas + p) * (1 - pres),
      leve = max(0, cos(pas + p)) * 2.4 * (1 - pres);
    ruban(
      arrondie(
        [
          [u, v],
          [u + b * 1.6 + (u < 0 ? -1.6 : 0.6), v * 0.52],
          [u + b * 4.4, leve + 1.4],
          [u + b * 4.4 + 2.2, leve + 0.9],
        ],
        4,
      ).map(ou),
      q => 5.4 - 3.4 * q,
      c,
    );
  };
  patte(-8.5, 13, 0, CREUX);
  patte(8, 13, 2.2, CREUX);
  /* la queue, en panache */
  const Q = suite(8, q => [-11 - 9 * q + 2 * sin(t * 9) * q, 17 + 13 * q + 3 * sin(t * 9 - q * 2) * q]).map(ou),
    q0 = ruban(Q, q => 3 * (1 - q) + 7.4 * sin(q * PI) ** 0.8, CLAIR2);
  bord(q0.d, 0.6);
  const corps = arrondie(
    [
      [-12, 10],
      [-13.4, 16],
      [-10, 20.4],
      [-3, 20.6 + respire],
      [4, 21.4 + respire],
      [9.4, 24],
      [12.4, 18],
      [11, 11.4],
      [5, 9.6],
      [-4, 11.2],
      [-12, 10],
    ].map(([u, v]) => [u, v - (u < 0 ? assis * 5 : 0)]),
    4,
  ).map(ou);
  poly(EAU, corps.flat());
  poly(
    CLAIR,
    arrondie(
      [
        [-10, 13],
        [-8, 17.6],
        [0, 18],
        [7, 19.4],
        [9, 15],
        [2, 12.6],
        [-10, 13],
      ],
      3,
    )
      .map(([u, v]) => ou([u, v - (u < 0 ? assis * 5 : 0)]))
      .flat(),
    0.9,
  );
  bord(corps.slice(4, 22), 1);
  patte(-10, 12, PI, EAU);
  patte(9.6, 13, PI + 2.2, EAU);
  /* la tête se baisse vers la flamme */
  const [cx, cy] = cible(o),
    tx = lp(15, cx / s - 11, pres * 0.6),
    ty = lp(27, cy / s + 3, pres * 0.7),
    z = lp(-0.1, -0.35, pres),
    pt = ([u, v]) => ou([tx + u * cos(z) - v * sin(z), ty + u * sin(z) + v * cos(z)]);
  ruban(
    [
      [8, 19],
      [(8 + tx) / 2, lp(19, ty, 0.6)],
      [tx - 1, ty],
    ].map(ou),
    () => 9,
    EAU,
  );
  poly(
    CREUX,
    [
      [-3, 3],
      [-7.4, 9.6 + sin(t * 5)],
      [-0.4, 5],
    ]
      .map(pt)
      .flat(),
  );
  const T2 = arrondie(
    [
      [-5, -2],
      [-4.8, 3],
      [-1, 5.2],
      [3, 4],
      [6, 1.6],
      [10.4, 0.6],
      [11, -1.8],
      [6, -3.4],
      [0, -4],
      [-5, -2],
    ],
    3,
  ).map(pt);
  poly(EAU, T2.flat());
  poly(
    CLAIR2,
    [
      [-1.6, 4],
      [-3.4, 11 + sin(t * 5 + 1)],
      [2.4, 4.4],
    ]
      .map(pt)
      .flat(),
  );
  poly(
    CLAIR,
    [
      [0, 2.6],
      [4, 1.6],
      [9.6, -0.4],
      [6, -2],
      [0, -2],
    ]
      .map(pt)
      .flat(),
    0.9,
  );
  bord(T2.slice(2, 17), 0.95);
  disc(VIF, ...pt([3, 1.4]), 0.85, 0.85, 8);
  disc(BORD, ...pt([10.8, -0.3]), 1, 0.9, 8);
  /* la langue */
  if (pres > 0.5)
    ruban(
      [
        [9, -2],
        [12, -3.2],
        [14.6 + sin(t * 11), -1.6],
      ].map(pt),
      q => 2 - q,
      GOUTTE,
      pres * 2 - 1,
    );
}

/* 6. LA MAIN : elle sort de la flaque, doigts ouverts, et se referme sur la flamme */
function main(o) {
  const { l, H, k, t, pres } = o,
    en = repere(o);
  flaque(o);
  if (k < 0.06) return;
  const pli = 0.32 + 0.9 * pres, // le poignet se casse vers la lumière
    P = [0.04 * l + 2 * sin(t * 1.4) + 5 * pres, H * 0.6],
    ou = ([u, v]) => en([P[0] + u * cos(-pli) - v * sin(-pli), (P[1] + u * sin(-pli) + v * cos(-pli)) * k]);
  /* le bras, large au pied : l'eau y remonte */
  const B = arrondie(
      [
        [-l * 0.86, 0],
        [-l * 0.44, H * 0.12],
        [-l * 0.26, H * 0.34],
        [P[0] - 5.2, P[1]],
      ],
      5,
    ),
    A = arrondie(
      [
        [P[0] + 4.6, P[1] - 1],
        [l * 0.2, H * 0.32],
        [l * 0.36, H * 0.1],
        [l * 0.8, 0],
      ],
      5,
    ),
    bras = [...B, ...A].map(([u, v]) => en([u, v * k]));
  poly(EAU, bras.flat());
  poly(
    CLAIR,
    [
      [-l * 0.3, 0.5],
      [-l * 0.16, H * 0.3],
      [P[0] - 2.6, P[1]],
      [P[0] + 0.8, P[1]],
      [-l * 0.02, H * 0.28],
      [l * 0.04, 0.5],
    ]
      .map(([u, v]) => en([u, v * k]))
      .flat(),
    0.9,
  );
  bord(bras.slice(0, 16), 1);
  /* les doigts : trois phalanges, qui s'enroulent */
  const doigt = (u, v, a, L, w, c, e) => {
    let z = PI / 2 + a;
    const D = [[u, v]];
    for (let j = 0; j < 3; j++) {
      const n = L * [0.44, 0.32, 0.24][j];
      D.push([D[j][0] + cos(z) * n, D[j][1] + sin(z) * n]);
      z -= e * (0.24 + 1.05 * pres) + 0.06 * sin(t * 2 + u);
    }
    const R = ruban(arrondie(D, 4).map(ou), q => w * (1 - 0.5 * q ** 2), c);
    disc(c, ...ou(D[3]), w * 0.25, undefined, 9);
    bord(o.sens > 0 ? R.d : R.g, 0.65);
  };
  poly(EAU, [en([P[0] - 5.2, (P[1] - 1) * k]), ou([-5.4, 3]), ou([4.6, 3]), en([P[0] + 4.6, (P[1] - 2) * k])].flat());
  doigt(4.4, 2.4, -0.95, 10.5, 4.2, CLAIR, -0.35); // le pouce
  doigt(-4.2, 8, 0.34, 12, 3.4, CREUX, 1);
  const paume = arrondie(
    [
      [-5, -1],
      [-6, 5],
      [-4.6, 9.8],
      [0, 11],
      [4.4, 10],
      [5.4, 5],
      [4.4, -1],
    ],
    4,
  ).map(ou);
  poly(EAU, paume.flat());
  poly(
    CLAIR,
    [
      [-2, 0],
      [-2.6, 6],
      [0, 8.6],
      [3, 7.4],
      [3.4, 1],
    ]
      .map(ou)
      .flat(),
    0.8,
  );
  bord(paume.slice(3, 12), 0.9);
  doigt(-2.2, 9.4, 0.14, 15, 3.9, EAU, 1);
  doigt(1, 9.8, -0.04, 16, 4, CLAIR, 1);
  doigt(4, 8.8, -0.24, 14, 3.8, CLAIR2, 1);
  gouttes(4, t, k, (i, h) => ou([-4 + 9 * h, 4]));
}

/* 7. LA MÉMOIRE DE L'EAU : l'eau garde la forme de ce qui l'a touchée. Elle refait les gestes de Doriane, un peu plus tard, comme un souvenir. */
const RETARD = 1.4, // en secondes
  PAS = 1 / 12, // un souvenir tous les douzièmes de seconde
  FIN = 6; // de points par pixel du monde
const [LARGE, HAUTE, PIED] = [64, 60, 52]; // le cadre d'un souvenir, et où sont ses pieds
const toile = () => Object.assign(document.createElement('canvas'), { width: LARGE * FIN, height: HAUTE * FIN });
const memoire = { L: [], t: 0, P: null };
/* une image d'elle, changée en eau : sa silhouette, ses couleurs noyées, un bord clair */
function souvenir(r, P, y, q) {
  const { forme, clair } = q,
    c = forme.getContext('2d'),
    d = clair.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, forme.width, forme.height);
  c.setTransform(FIN, 0, 0, FIN, (LARGE / 2 - P.x) * FIN, (PIED - P.y) * FIN);
  r.elle(null, c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  for (const [h, k] of [
    [0, EAU],
    [22, CLAIR],
    [36, EAU],
  ]) {
    c.globalAlpha = 0.6;
    c.fillStyle = k;
    c.fillRect(0, h * FIN, forme.width, forme.height);
  }
  c.globalAlpha = 1;
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, forme.width, forme.height);
  d.drawImage(forme, 0, 0);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = BORD;
  d.fillRect(0, 0, forme.width, forme.height);
  return Object.assign(q, { f: P.f, saut: abs(P.y - y) < 60 ? min(0, P.y - y) : 0 });
}
function reflet(o) {
  const { H, k, t, x, y, sens, r, P } = o,
    { L } = memoire;
  flaque(o);
  /* une autre salle, ou la même reprise au début : elle n'a encore rien vu */
  if (memoire.P !== P) {
    L.length = 0;
    Object.assign(memoire, { P, t: -1 });
  }
  if (t - memoire.t >= PAS) {
    memoire.t = t;
    const vieux = L.length * PAS > RETARD ? L.shift() : { forme: toile(), clair: toile() };
    L.push(souvenir(r, P, y, vieux));
  }
  if (k < 0.06) return;
  const q = L[0];
  G.save();
  G.beginPath();
  G.rect(x - 60, y - 120, 120, 120.4);
  G.clip();
  G.translate(x, y + q.saut * k + (1 - k) * H * 1.1);
  G.scale(q.f * sens, 1); // ses gestes, mais tournée vers la lumière
  const pose = (i, u, v) => G.drawImage(i, u - LARGE / 2, v - PIED, LARGE, HAUTE);
  for (const [u, v] of [
    [-0.7, -0.5],
    [0.7, -0.5],
    [0, -0.9],
  ])
    pose(q.clair, u, v);
  pose(q.forme, 0, 0);
  G.restore();
  gouttes(4, t, k, (i, u) => [x + (u - 0.5) * 16, y - 20 + 8 * u]);
}

/* 8. LE SAUT : un jet qui bondit d'une flaque à la suivante. Derrière lui, il ne laisse rien. */
function saut(o) {
  const { l, H, k, t, pres } = o,
    en = repere(o),
    cy = cible(o)[1],
    q = (t * 0.62) % 1,
    d = l * 1.15;
  if (k < 0.06) return flaque(o);
  /* la flaque d'où il part se vide, celle où il tombe se remplit */
  const rond = (u, a) => {
    if (a < 0.04) return;
    const L = suite(14, v => {
      const z = v * 2 - 1;
      return en([u + z * l * 0.62 * a, 2.4 * a * sqrt(1 - z * z)]);
    });
    poly(EAU, [...L.flat(), ...en([u + l * 0.62 * a, -0.6]), ...en([u - l * 0.62 * a, -0.6])]);
    bord(L, 0.8);
  };
  rond(-d, lp(1.5, 1 - q * 0.9, k));
  rond(d, k * (0.35 + 0.65 * q));
  /* le jet : une arche, plus épaisse devant ; près de la flamme, il lui passe au travers */
  const haut = lp(H * 1.05, max(H * 0.7, cy + 5), pres) * k,
    arche = v => [lp(-d, d, v), 4 * haut * v * (1 - v)],
    A = suite(26, v => arche(v)).map(en),
    R = ruban(A, v => (3.2 + 5 * sin(((v * 1.6 - t * 1.4) % 1) * PI) ** 2) * lp(0.6, 1, k), EAU);
  ruban(A, v => (1.2 + 2.6 * sin(((v * 1.6 - t * 1.4) % 1) * PI) ** 2) * k, CLAIR2, 0.9);
  bord(o.sens > 0 ? R.d : R.g, 0.95);
  /* des perles d'eau courent devant */
  for (let i = 0; i < 5; i++) {
    const v = (t * 0.9 + i * 0.21) % 1,
      [a, b] = arche(v),
      z = 1.6 * sin(v * PI);
    disc(GOUTTE, ...en([a, b + 3.4 + 2 * ((i * 0.618) % 1)]), z * 0.8, undefined, 7);
  }
  for (let i = 0; i < 4; i++) {
    const v = (t * 1.6 + i * 0.25) % 1,
      [a, b] = [(i % 2 ? 1 : -1) * v * 7, 9 * v * (1 - v) * 3];
    disc(GOUTTE, ...en([d + a, b]), 1.1 * (1 - v), undefined, 6);
  }
}

export const ALLURES = [
  ['La griffe', 'La vague, avec des doigts d’écume qui se referment.', griffe],
  ['Le voile', 'Un drap d’eau dressé. Sous la capuche, personne.', voile],
  ['Le cou', 'Elle n’éteint pas la flamme : elle se penche, et la boit.', cou],
  ['La goutte', 'Une seule, énorme. Elle avance par petits bonds.', goutte],
  ['Le chien', 'Il veut jouer. Un coup de langue, et tout est noir.', chien],
  ['La main', 'Elle sort de la flaque, et se referme sur la lumière.', main],
  ['La mémoire de l’eau', 'Elle a gardé ta forme. Elle refait ce que tu viens de faire.', reflet],
  ['Le saut', 'Un jet qui bondit d’une flaque à la suivante.', saut],
];
