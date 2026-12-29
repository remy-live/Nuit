/* ═════════════ LES CHEVEUX DE DORIANE ═════════════
   Nattés dans le dos, ou détachés. Dans les deux cas : une calotte posée sur le crâne, et de l'étoffe qui pend.
   L'étoffe est faite de colonnes de nœuds, tenues par le haut et cousues entre elles : elle bouge d'un seul tenant.
   Chaque nœud veut revenir à sa place, il a de l'élan, le vent le pousse ; la tête, le cou et les épaules l'arrêtent. */
/* oreilles : de combien les cheveux noués les couvrent, de 0 (le haut seulement) à 1 (tout entières) */
const Coiffures = ({ relief, fond, oreilles = 0 }) => {
  const COL = 7,
    ZC = -8;
  const norme = q => {
    const l = Math.hypot(...q) || 1;
    return q.map(x => x / l);
  };

  /* ── les calottes ── des anneaux, du sommet vers le bas. Chacun part de la racine, passe sur le côté, finit derrière.
     y, demi-largeur, la racine à gauche, à droite, sa profondeur (derrière l'axe : elle passe derrière le cou), jusqu'où derrière */
  const calotte = L => L.map(([y, W, g, d, ze, ar]) => [y, W, g, d, fond(ze), fond(ar)]);
  const ANNEAUX = calotte([
    [66, 23, 0, 0, 20, -36],
    [57, 35.5, 0, 0, 41, -50],
    [48.5, 45, 0, 0, 49, -59],
    [47, 46, 6, 14, 49.5, -60],
    [35, 49, 24.6, 32, 45, -66],
    [20, 52.5, 35, 36.8, 37, -68],
    [4, 56, 39.6, 40.6, 33, -67],
    [-8, 56, 38.6, 39.6, 30, -65] /* devant les oreilles : une mèche couvre l'arrière de la joue */,
    [-20, 56, 36.4, 37.4, 27, -63],
    [-31, 56, 33.6, 34.6, 22, -60],
    [-44, 55.5, 32, 33, 12, -58],
    [-66, 49, 33, 33.6, -4, -56],
    [-90, 40, 33, 33, -10, -52],
  ]);
  /* détachés : ils ont du corps. Ils se soulèvent à la racine, s'ouvrent sur les côtés et ondulent */
  const AMPLES = calotte([
    [69, 24, 0, 0, 18, -38],
    [61, 38, 0, 0, 39, -54],
    [51.5, 49, 0, 0, 49, -63],
    [47, 52, 6, 14, 49.5, -66],
    [35, 57, 24.6, 32, 45, -72],
    [20, 61.5, 35, 36.8, 37, -74],
    [4, 65, 39.6, 40.6, 33, -73],
    [-10, 67.5, 38.4, 39.4, 30, -71],
    [-24, 67, 35.4, 36.4, 25, -69],
    [-38, 63.5, 32.5, 33.5, 17, -66],
    [-52, 62.5, 32, 33, 6, -64],
    [-68, 65, 33, 33.6, -4, -62],
    [-90, 58, 33, 33, -10, -56],
  ]);
  /* tirés vers la nuque : de la tempe, ils passent sur l'oreille, plus ou moins bas, puis derrière elle, et la natte part de là.
     Chaque anneau est donné deux fois : oreille dégagée, oreille couverte. */
  const NOUES = [
    ...ANNEAUX.filter(a => a[0] > 15),
    ...calotte(
      [
        [
          [13, 54.8, 38.5, 39.5, 34, -67],
          [13, 55.4, 38.5, 39.5, 34, -67],
        ],
        [
          [8, 55.6, 43, 44, 22, -67],
          [6, 56.4, 40, 41, 31, -67],
        ],
        [
          [4, 56, 47.5, 47.5, 9, -66],
          [-2, 57, 42.5, 43.5, 26, -66],
        ],
        [
          [1, 56, 51, 51, -4, -65],
          [-10, 57, 46, 46.5, 19, -65],
        ],
        [
          [-4, 55.7, 54.4, 54.4, -22, -64],
          [-18, 56, 50, 50, 8, -63],
        ],
        [
          [-18, 53, 51.2, 51.2, -30, -60],
          [-26, 52.5, 51.2, 51.2, -14, -60],
        ],
        [
          [-30, 45, 41, 41, -30, -57],
          [-33, 45, 42, 42, -30, -57],
        ],
        [
          [-39, 35, 28, 28, -30, -55],
          [-40, 35, 28, 28, -30, -55],
        ],
        [
          [-47, 25, 17, 17, -30, -54],
          [-47, 25, 17, 17, -30, -54],
        ],
        [
          [-54, 14, 3, 3, -30, -54],
          [-54, 14, 3, 3, -30, -54],
        ],
      ].map(([degagee, couverte]) => degagee.map((v, i) => lp(v, couverte[i], oreilles))),
    ),
  ];
  const tisser = (R, meches) => {
    const P = [[0, R[0][0] + 2, ZC]],
      T = [],
      mats = [],
      rang = [];
    for (const s of [-1, 1])
      for (const [i, [y, W, gauche, droite, ze, ar]] of R.entries()) {
        const xe = s < 0 ? gauche : droite,
          derriere = ze < ZC - 4,
          pli = Math.asin(Math.min(1, xe / W)),
          a0 = derriere ? Math.PI - pli : pli,
          av = derriere ? 0 : (ze - ZC) / Math.cos(a0),
          L = [];
        /* le retour : l'épaisseur des cheveux contre la joue */
        L.push(P.push([s * xe * 0.9, y - (xe ? 0 : 2), derriere ? ZC + Math.cos(a0) * (ZC - ar) + 4 : ze - 9]) - 1);
        for (let j = 0; j <= COL; j++) {
          const a = lp(a0, Math.PI, j / COL),
            c = Math.cos(a);
          L.push(P.push([s * W * Math.sin(a), y, ZC + c * (c > 0 ? av : ZC - ar)]) - 1);
        }
        rang.push(L);
        if (!i)
          for (let j = 1; j <= COL; j++) {
            T.push(s < 0 ? [0, L[j], L[j + 1]] : [0, L[j + 1], L[j]]);
            mats.push('cheveux');
          }
        else {
          const H = rang[rang.length - 2];
          for (let j = 0; j <= COL; j++) {
            if (s < 0) T.push([H[j], L[j + 1], L[j]], [H[j], H[j + 1], L[j + 1]]);
            else T.push([H[j], L[j], L[j + 1]], [H[j], L[j + 1], H[j + 1]]);
            const m = i > 1 && meches(i, j) ? 'meche' : 'cheveux';
            mats.push(m, m);
          }
        }
      }
    return { P, T, mats, rang };
  };
  /* la profondeur des cheveux, là où ils sont devant */
  const dessus = (R, x, y) => {
    const i = R.findIndex(a => a[0] <= y),
      [a, b] = [R[i - 1], R[i]],
      z = [a, b].map(([, W, xe, , ze]) => {
        const av = (ze - ZC) / Math.sqrt(1 - (xe / W) ** 2);
        return ZC + av * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));
      });
    return lp(z[0], z[1], (a[0] - y) / (a[0] - b[0]));
  };
  /* le reflet de l'intro, posé dessus */
  const REFLET = (() => {
    const P = [
      [-31, 43.5],
      [-22, 54],
      [-3, 58.5],
      [-13, 51.5],
      [-26, 42.5],
    ].map(([x, y]) => [x, y, dessus(ANNEAUX, x, y) + 3]);
    return {
      mat: 'lien',
      id: 2,
      dur: 1,
      sansOmbre: 1,
      P,
      T: [
        [0, 4, 3],
        [0, 3, 1],
        [1, 3, 2],
      ],
    };
  })();

  /* le suroît tasse les cheveux */
  const tasse = ([x, y, z]) => (y > 34 ? [x * 0.93, 34 + (y - 34) * 0.8, -8 + (z + 8) * 0.9] : [x, y, z]);
  const tasseAmples = ([x, y, z]) => {
    const k = cl((y + 4) / 34, 0, 1);
    return [x * lp(1, 0.78, k), y > 34 ? 34 + (y - 34) * 0.7 : y, -8 + (z + 8) * lp(1, 0.84, k)];
  };

  /* où pend la natte, de la nuque aux reins. x, y, z, demi-largeur */
  const DOS = [
    [0, -38, -50, 9],
    [0, -50, -58, 11.5],
    [0, -64, -61, 12],
    [-1, -79, -61, 11.5],
    [-2, -96, -58, 10.5],
    [-3, -112, -55, 9],
    [-3, -125, -54, 7],
  ].map(([x, y, z, l]) => [x, y, fond(z), l]);
  /* la natte du jeu (NATTE, dans corps.js), en volume. N : ses nœuds ; yaw : de combien son dos est tourné */
  const TOURS = 6,
    POINTE = 1.7; // ce qui dépasse du lien, en tours
  const tresser = (N, yaw) => {
    const L = [0],
      S = [],
      flanc = [Math.cos(yaw), 0, -Math.sin(yaw)],
      dos = [-Math.sin(yaw), 0, -Math.cos(yaw)];
    for (let i = 1; i < N.length; i++) L.push(L[i - 1] + ecart(N[i], N[i - 1]));
    const pas = L.at(-1) / (TOURS + POINTE);
    /* un point : u, en tours depuis le haut ; b, l'angle autour d'elle ; k, à quelle distance du milieu */
    const point = (u, b, k) => {
      const m = u * pas;
      let i = 1;
      while (i < N.length - 1 && L[i] < m) i++;
      const [p, q] = [N[i - 1], N[i]],
        f = (m - L[i - 1]) / (L[i] - L[i - 1]),
        l = lp(p[3], q[3], cl(f, 0, 1)) * k,
        t = norme(q.slice(0, 3).map((v, c) => v - p[c])),
        droit = v => {
          const d = v.reduce((e, x, c) => e + x * t[c], 0);
          return norme(v.map((x, c) => x - d * t[c]));
        },
        [x, w] = [droit(flanc), droit(dos)];
      return x.map((v, c) => lp(p[c], q[c], f) + (v * Math.sin(b) * NATTE.large + w[c] * Math.cos(b) * NATTE.epaisse) * l);
    };
    /* un tuyau : hauteurs et grosseurs */
    const tuyau = (R, mat) => {
      const P = [],
        T = [],
        n = 8;
      R.forEach(([u, k], i) => {
        for (let j = 0; j < n; j++) {
          P.push(point(u, (j / n) * TAU, k));
          if (!i) continue;
          const [a, b] = [(i - 1) * n + j, (i - 1) * n + ((j + 1) % n)];
          T.push([a, a + n, b + n], [a, b + n, b]);
        }
      });
      S.push({ P, T, mat });
    };
    tuyau(
      [
        [-0.5, 0.5],
        [0.3, 0.92],
        [TOURS, 0.8],
        [TOURS + 0.8, 0.7],
        [TOURS + POINTE, 0.06],
      ],
      'cheveux',
    );
    for (let i = 0; i < TOURS * 2; i++) {
      const c = i % 2 ? 1 : -1,
        P = [],
        T = [],
        mats = [];
      for (let j = 0; j <= 8; j++) {
        const a = lp(NATTE.debut, 1, j / 8),
          m = i / 2 + NATTE.milieu(a),
          h = NATTE.demi(j / 8);
        /* le haut passe sur la maille d'avant, le bas glisse sous la suivante */
        for (const [d, k] of [
          [-h, 1.02],
          [-h * 0.1, 1.16],
          [h, 0.9],
        ])
          P.push(point(m + d, c * a * Math.PI, k));
        if (!j) continue;
        for (const r of [0, 1]) {
          const q = 3 * (j - 1) + r;
          T.push([q, q + 1, q + 4], [q, q + 4, q + 3]);
          const t = r ? 'creux' + (c < 0 ? 'A' : 'B') : c < 0 ? 'lueurA' : 'brinA';
          mats.push(t, t);
        }
      }
      S.push({ P, T, mat: 'cheveux', mats });
    }
    tuyau(
      [
        [TOURS - 0.15, 1],
        [TOURS + 0.25, 0.98],
      ],
      'laine',
    );
    return S;
  };

  /* un pan de cheveux : de la raie, il longe le visage et tombe devant l'épaule. Cinq colonnes, du bord du visage (0) vers l'oreille (1).
     Il est bombé, et il ondule : la vague le traverse en biais. */
  const RAIE = 1,
    /* y, le bord du visage, le bord du dehors, leur profondeur, la force de la vague */
    CHUTE = [
      [4, 39.8, 67, 36, 2, 0.2],
      [-13, 38.8, 70, 34, 0, 0.5],
      [-30, 36, 70, 33, 2, 0.8],
      [-47, 35, 67, 33, 6, 1],
      [-64, 35.5, 67, 35, 12, 1],
      [-81, 38, 68, 38, 20, 1],
      [-97, 43, 65, 40, 27, 0.8],
    ],
    BAS = [6, -4, 2, -5, 7], // les colonnes ne finissent pas à la même hauteur
    pan = s => {
      const bord = [s < 0 ? [15, 24.8, 35] : [17, 31.5, 36.8], [46.5, 36, 21]],
        haut = [
          [24, 63],
          [47, 52],
          [63, 29],
        ];
      return [0, 0.25, 0.5, 0.75, 1].map((u, j) => [
        [3 + s * RAIE, 50 + u * 13, dessus(AMPLES, 3, 50 + u * 13) + 2],
        ...haut.map(([X, Y], i) => {
          const x = s * lp(bord[0][i], X, u),
            y = lp(bord[1][i], Y, Math.pow(u, 0.8));
          return [x, y, dessus(AMPLES, x, y) + 2 + 5 * Math.sin(Math.PI * u)];
        }),
        ...CHUTE.map(([y, a, b, av, ar, k], i) => {
          const f = y / 12.5 + u * 1.6 + (s > 0 ? 0.9 : 0),
            bombe = Math.sin(Math.PI * Math.min(1, u * 1.15));
          return [
            s * (lp(a, b, u) + Math.sin(f) * 3.4 * k * (0.4 + 0.6 * u)),
            y + (i === CHUTE.length - 1 ? BAS[j] : 0),
            lp(av, ar, u * u * 0.6 + u * 0.4) + bombe * 8 + Math.cos(f) * 4 * k,
          ];
        }),
      ]);
    },
    PANS = [-1, 1].map(pan);

  /* la lumière sur les cheveux est peinte, comme sur son visage. Elle suit la mèche : deux triangles qui se partagent un rang ont la même teinte,
     et le passage de l'une à l'autre se fait en biais, jamais en travers. cotes[k] : la teinte du rang, entre deux colonnes. */
  const JOUR = [-0.46, 0.58, 0.67],
    REBOND = [0.42, 0.42, 0.8]; // ce que le côté sombre reçoit encore
  const teinte = (haut, a, b, bas, seuils, cote) => {
    const u = b.map((x, c) => x - a[c]),
      v = bas.map((x, c) => x - haut[c]),
      n = norme([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]),
      f = n[0] * a[0] + n[2] * (a[2] + 40) < 0 ? -1 : 1,
      vers = L => f * (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]),
      l = Math.max(vers(JOUR), vers(REBOND)),
      k = seuils.findIndex(q => l > q);
    return k < 0 ? 'cheveux' : ['lueur', 'brin', 'creux'][k] + cote;
  };
  /* cols : des colonnes de points. Rend, pour chaque bande et chaque rang, sa teinte */
  const eclairer = (cols, seuils, cote) =>
    cols.slice(1).map((q, j) =>
      q.map((_, i) => {
        const m = k => {
          const z = cl(k, 0, q.length - 1);
          return q[z].map((x, c) => (x + cols[j][z][c]) / 2);
        };
        return teinte(m(i - 1), cols[j][i], q[i], m(i + 1), seuils, cote);
      }),
    );

  /* ═══ LES COIFFURES ═══ vole : à partir de quel anneau la calotte elle-même est de l'étoffe */
  const COIFFURES = {
    natte: {
      nom: 'Natte',
      base: NOUES,
      vole: 99,
      tasse,
      meches: (i, j) => (j === 2 && i < 7) || (j === 4 && i < 11) || (j === 6 && i > 3),
    },
    libres: { nom: 'Détachés', base: AMPLES, vole: 7, tasse: tasseAmples, meches: () => 0 },
  };

  /* ═══ LE MOUVEMENT ═══ */
  const PAS = 1 / 60,
    FREIN = 5, // l'air
    COUTURE = 0.35, // deux colonnes voisines restent à leur distance
    SORTIE = 0.8, // de combien, au plus, la tête ou l'épaule la repousse à chaque passage
    PORTANCE = 190; // ce que pèse une unité de vent
  /* ce que le vent fait ici, maintenant : il arrive par vagues, et il soulève */
  const rafale = (t, V) => {
    const g = 0.72 + 0.3 * Math.sin(t * 1.3) + 0.22 * Math.sin(t * 2.9 + 1),
      A = Math.abs(V);
    return ([x, y]) => [
      V * g * (1 + 0.35 * Math.sin(t * 7 + y * 0.05 - x * 0.02)),
      A * (0.16 + 0.3 * Math.sin(t * 8.3 + y * 0.07 - x * 0.03)),
      A * 0.22 * Math.sin(t * 6.1 + x * 0.05),
    ];
  };
  /* la tête : y, demi-largeur, devant, derrière */
  const COGNE = [
    [70, 12, 4, -20],
    [56, 34, 36, -48],
    [36, 48, 50, -63],
    [4, 50.5, 48, -64],
    [-28, 46, 36, -52],
    [-44, 27, 30, -44],
    [-58, 23, 12, -42],
    [-130, 23, 12, -42],
  ];
  const MAILLE = 4,
    VISAGE = Array.from({ length: 31 }, (_, j) =>
      Array.from({ length: 23 }, (_, i) => relief((i - 11) * MAILLE, (j - 16) * MAILLE)),
    );
  /* la peau du visage à cet endroit : le nez et le menton dépassent du crâne */
  const peau = (x, y) => {
    const u = x / MAILLE + 11,
      v = y / MAILLE + 16,
      i = Math.floor(u),
      j = Math.floor(v);
    if (i < 0 || i > 21 || j < 0 || j > 29) return -99;
    const [a, b] = [VISAGE[j], VISAGE[j + 1]];
    return lp(lp(a[i], a[i + 1], u - i), lp(b[i], b[i + 1], u - i), v - j);
  };
  const repousser = (p, e, Hi, H) => {
    const q = Hi(p);
    if (q[1] > 78) return p;
    let i = 1;
    while (i < COGNE.length - 1 && COGNE[i][0] > q[1]) i++;
    const [a, b] = [COGNE[i - 1], COGNE[i]],
      t = cl((a[0] - q[1]) / (a[0] - b[0]), 0, 1),
      W = lp(a[1], b[1], t) + e,
      dz = q[2] - ZC,
      D = (dz > 0 ? lp(a[2], b[2], t) - ZC : ZC - lp(a[3], b[3], t)) + e,
      l = Math.hypot(q[0] / W, dz / D),
      k = l < 1 ? 1 / Math.max(l, 0.2) : 1,
      z = ZC + dz * k,
      s = dz > 0 ? peau(q[0] * k, q[1]) + e - z : 0,
      m = [q[0] * (k - 1), 0, z + s * cl(s, 0, 1) * cl((16 - s) / 8, 0, 1) - q[2]],
      f = Math.hypot(m[0], m[2]);
    return f < 1e-3 ? p : H(q.map((x, c) => x + m[c]));
  };

  /* une étoffe, un pas de temps. cols : ses colonnes { R : où chaque nœud voudrait être, L : ses longueurs } · mou · poids · pris : combien de nœuds sont tenus
     · e : l'épaisseur gardée avec ce qu'elle touche · cote : devant l'épaule (1), ou derrière (-1) */
  function bouger({ cols, large, mou, poids = 1, pris, e, cote }, B, w, monde) {
    const frein = Math.exp(-FREIN * PAS),
      raide = lp(130, 34, mou),
      pli = lp(0.5, 0.12, mou),
      N = cols[0].R.length,
      Q = cols.map(({ R }, j) => {
        const { p, v } = B[j];
        return p.map((x, i) => {
          if (i < pris) return [...R[i]];
          const prise = (PORTANCE / poids) * Math.sqrt((i - pris + 1) / (N - pris)),
            W = w(x);
          return x.map((X, c) => X + (v[i][c] * frein + ((R[i][c] - X) * raide + W[c] * prise) * PAS) * PAS);
        });
      });
    /* rend à deux nœuds leur distance ; le premier peut être tenu */
    const lier = (a, b, l, k, tenu) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1,
        f = (1 - l / d) * k;
      for (let c = 0; c < 3; c++) {
        const m = (b[c] - a[c]) * f;
        if (!tenu) a[c] += m / 2;
        b[c] -= tenu ? m : m / 2;
      }
    };
    for (let tour = 0; tour < 6; tour++)
      for (let i = pris; i < N; i++)
        cols.forEach(({ R, L }, j) => {
          const q = Q[j];
          if (i > pris) {
            /* elle se courbe, elle ne se casse pas : où il serait si la colonne gardait sa forme, à partir du nœud d'avant */
            const ici = norme(q[i - 1].map((x, c) => x - q[i - 2][c])),
              la = norme(R[i - 1].map((x, c) => x - R[i - 2][c])),
              va = norme(R[i].map((x, c) => (x - R[i - 1][c]) / L[i] + ici[c] - la[c]));
            for (let c = 0; c < 3; c++) {
              const d = (q[i - 1][c] + va[c] * L[i] - q[i][c]) * pli;
              q[i][c] += d * 0.7;
              q[i - 1][c] -= d * 0.3;
            }
          }
          lier(q[i - 1], q[i], L[i], 1, i === pris);
          if (j) lier(Q[j - 1][i], q[i], large[j][i], COUTURE);
          if (tour > 2) q[i] = monde(q[i], e, cote);
        });
    Q.forEach((q, j) =>
      q.forEach((x, i) => {
        const { p, v } = B[j];
        v[i] = x.map((X, c) => (X - p[i][c]) / PAS);
        p[i] = x;
      }),
    );
  }

  const ecart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const etoffe = (R, plus) => ({
    ...plus,
    cols: R.map(q => ({ R: q, L: q.map((p, i) => (i ? ecart(p, q[i - 1]) : 0)) })),
    large: R.map((q, j) => (j ? q.map((p, i) => ecart(p, R[j - 1][i])) : null)),
  });

  function avancer(E, L, o, monde) {
    const t = o.t || 0,
      cle = [o.coiffure, o.chapeau, o.tenue].join();
    if (E.cle !== cle) {
      E.cle = cle;
      E.t = t - 1.5; /* le vent souffle déjà quand on arrive */
      E.B = L.map(b => b.cols.map(({ R }) => ({ p: R.map(q => [...q]), v: R.map(() => [0, 0, 0]) })));
    }
    if (t < E.t || t - E.t > 3) E.t = t;
    for (; t - E.t >= PAS * 0.99; E.t += PAS) L.forEach((b, j) => bouger(b, E.B[j], rafale(E.t, o.vent || 0), monde));
  }

  /* la surface d'un pan. Il finit en deux pointes, chacune tenue par trois colonnes. */
  const POINTES = [
    [0, 1, 2, 1.3],
    [2, 3, 4, 0.8],
  ];
  const surface = cols => {
    const P = cols.flat(),
      N = cols[0].length,
      T = [];
    for (let j = 0; j + 1 < cols.length; j++) {
      const a = j * N,
        b = a + N;
      for (let i = 1; i < N; i++) T.push([a + i - 1, b + i, b + i - 1], [a + i - 1, a + i, b + i]);
    }
    for (const [j, k, l, f] of POINTES) {
      const [q, p] = [cols[k][N - 1], cols[k][N - 2]],
        t = P.push(q.map((x, c) => x + (x - p[c]) * f)) - 1,
        [a, b, c] = [j, k, l].map(z => z * N + N - 1);
      T.push([a, t, b], [b, t, c]);
    }
    return { P, T };
  };

  /* ce qui ne dépend pas du moment se prépare une fois */
  for (const c of Object.values(COIFFURES)) {
    c.tissee = tisser(c.base, c.meches);
  }
  /* la calotte détachée : chaque côté a sa lumière */
  {
    const { tissee, base } = COIFFURES.libres,
      N = base.length;
    tissee.mats = [0, 1].flatMap(k => {
      const rangs = tissee.rang.slice(k * N, (k + 1) * N),
        t = eclairer(
          Array.from({ length: COL + 1 }, (_, j) => rangs.map(q => tissee.P[q[j + 1]])),
          [2, 0.93, 0.7],
          'AB'[k],
        ),
        une = (j, i) => (j ? t[j - 1][i] : 'cheveux');
      return rangs
        .flatMap((_, i) =>
          Array.from({ length: i ? COL + 1 : COL }, (_, j) => (i ? [une(j, i), une(j, i - 1)] : [une(j + 1, 0)])),
        )
        .flat();
    });
  }
  const TEINTES = PANS.map((p, k) => {
    const t = eclairer(p, k ? [0.955, 0.86, 0.6] : [0.94, 0.8, 0.55], 'AB'[k]),
      fin = p[0].length - 1;
    return [...t.flatMap(q => q.slice(1).flatMap((x, i) => [q[i], x])), ...t.map(q => q[fin])];
  });

  /* les cheveux, tels qu'ils sont à cet instant. H, suivre, contourner : comment la tête et le cou les placent · Hi : le retour · dehors : hors des épaules */
  function formes(o, { H, suivre, contourner, Hi, dehors, dedans }) {
    const libres = o.coiffure === 'libres',
      C = COIFFURES[libres ? 'libres' : 'natte'],
      { tissee } = C,
      sous = o.chapeau ? C.tasse : p => p,
      /* sous le suroît, aucune mèche ne passe à travers */
      coiffer = p => (dedans ? H(dedans(Hi(p))) : p),
      place = (p, g, cote) => dehors(contourner(coiffer(suivre(sous(p))), g), g, cote),
      monde = (p, e, cote) => {
        const q = contourner(coiffer(repousser(p, e, Hi, H)), e),
          r = dehors(q, e, cote),
          k = Math.min(1, SORTIE / (ecart(p, r) || 1));
        return p.map((x, c) => x + (r[c] - x) * k);
      },
      S = [],
      L = [],
      P = tissee.P.map(p => place(p, 2, -1));
    if (libres) {
      for (const s of [0, 1]) {
        const rangs = tissee.rang.slice(s * C.base.length + C.vole - 2, (s + 1) * C.base.length);
        L.push(
          etoffe(
            Array.from({ length: COL + 1 }, (_, j) => rangs.map(r => P[r[j + 1]])),
            { mou: 0.7, poids: 1.1, pris: 2, e: 2, cote: -1, rangs },
          ),
        );
      }
      PANS.forEach((p, k) =>
        L.push(
          etoffe(
            p.map(q => q.map(x => place(x, 3, 1))),
            { mou: 0.7, pris: 4, e: 3, cote: 1, teintes: TEINTES[k] },
          ),
        ),
      );
    } else
      L.push(
        etoffe([DOS.map(([x, y, z, r]) => place([x, y, z], r * 0.8, -1))], { mou: 0.5, poids: 1.5, pris: 2, e: 7, cote: -1 }),
      );
    const E = o.etat;
    if (E) avancer(E, L, o, monde);
    const ou = L.map((b, k) => b.cols.map(({ R }, j) => (E ? E.B[k][j].p : R)));
    /* la calotte suit son étoffe, et son retour contre la joue avec elle */
    L.forEach(({ rangs, cols }, k) =>
      rangs?.forEach((r, i) => {
        const d = ou[k][0][i].map((x, c) => x - cols[0].R[i][c]);
        P[r[0]] = P[r[0]].map((x, c) => x + d[c]);
        for (let j = 0; j <= COL; j++) P[r[j + 1]] = ou[k][j][i];
      }),
    );
    S.push({ mat: 'cheveux', mats: o.chapeau && !libres ? null : tissee.mats, id: 2, dur: 1, sansOmbre: 1, P, T: tissee.T });
    /* détachés, leurs facettes prennent déjà la lumière */
    if (!libres && !o.chapeau && o.reflet !== 0) S.push({ ...REFLET, P: REFLET.P.map(H) });
    /* natte: 0 : elle est ailleurs, couchée sur l'oreiller, ou hors de l'image */
    if (!libres && o.natte === 0) return S;
    if (!libres)
      tresser(
        ou[0][0].map((q, i) => [...q, DOS[i][3]]),
        o.corps || 0,
      ).forEach((n, i) => S.push({ ...n, id: 20 + i, dur: 1, sansOmbre: 1 }));
    else
      L.forEach(({ teintes }, k) => {
        if (teintes)
          S.push({
            mat: 'cheveux',
            mats: teintes,
            id: 61 + k,
            dur: 1,
            nu: 1,
            recul: o.chapeau ? 0 : -5,
            sansOmbre: 1,
            ...surface(ou[k]),
          });
      });
    return S;
  }
  return { formes, LISTE: Object.entries(COIFFURES).map(([cle, c]) => [cle, c.nom]) };
};
/* celle qu'elle porte, dans les cinématiques comme dans le jeu, et le vent des portraits */
const COIFFURE = { cle: 'natte', vent: 4 };
