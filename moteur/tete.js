/* La tête de Doriane. Vue de face, chaque point est là où l'intro le dessine ; sa profondeur est relevée sur une vraie tête
   (MakeHuman, modèle hm08, domaine public CC0), composée et mesurée par tete/essai.py et tete/dessin.py. La moitié droite : l'autre est son reflet. */
const TETE_DESSIN = {
  P: [
    [5, 58, 18],
    [5, 50, 42.5],
    [24, 56, 6],
    [26, 47, 34],
    [38, 30, 28.4],
    [47, 30, -4],
    [4.5, 20, 55.8],
    [5.5, 13, 54.2],
    [15, 20, 53.7],
    [27, 19, 46.9],
    [36, 14, 33.5],
    [31, 11, 44.9],
    [41, 12, 23.7],
    [40, 0, 29.2],
    [36.4, -14, 35.5],
    [48, 8, -10],
    [3, 7, 54],
    [8.5, 2, 42.6],
    [15, 9.3, 46],
    [22, 9.8, 45.7],
    [28.5, 4.5, 42.8],
    [22, 0.2, 46.6],
    [15, -0.6, 46.3],
    [11, -6, 48],
    [24, -7, 46],
    [22, -17, 47.6],
    [34.3, -6, 38.1],
    [31, -23, 38.4],
    [5, -15.5, 65],
    [3.5, -23, 58.9],
    [13, -20, 50.2],
    [15, -28, 50.2],
    [4.5, -33, 56.4],
    [0.5, -34, 56.1],
    [10.5, -35.5, 48.7],
    [0.5, -35.4, 56],
    [5.5, -37.6, 55.1],
    [1, -39.5, 54.6],
    [17, -38, 44.6],
    [4.2, -43, 52.6],
    [10, -43, 49.2],
    [3.8, -47.5, 53.1],
    [25.5, -33, 38.3],
    [19, -42, 34.3],
    [3, -52, 48.4],
    [9, -48.8, 43.5],
    [18, -45, 31],
    [33, -30, 5],
    [42, -13, -9],
    [0, -56, 12],
    [16, -51, 5],
    [20, -42, -14],
    [15, -38, -33],
    [0, -76, 7],
    [11, -76, 2],
    [16.5, -75, -15],
    [13, -72, -33],
    [0, -99, 9],
    [26, -98, 3],
    [56, -101, -22],
    [38, -92, -44],
  ],
  peau: [
    0, 1, 3, 0, 3, 2, 2, 3, 4, 2, 4, 5, 1, 6, 3, 6, 8, 3, 3, 8, 9, 3, 9, 4, 4, 9, 10, 6, 7, 8, 6, 16, 7, 7, 16, 17, 16, 23, 17,
    16, 30, 23, 10, 20, 26, 17, 23, 22, 22, 23, 21, 21, 23, 24, 21, 24, 20, 20, 24, 26, 23, 25, 24, 24, 25, 26, 30, 25, 23, 30,
    31, 25, 25, 27, 26, 25, 31, 27, 29, 32, 30, 30, 32, 31, 31, 32, 34, 29, 33, 32, 31, 34, 38, 31, 38, 27, 27, 38, 42, 34, 36,
    38, 36, 40, 38, 37, 40, 36, 37, 39, 40, 39, 41, 40, 40, 43, 38, 38, 43, 42, 40, 46, 43, 40, 45, 46, 40, 41, 45, 41, 44, 45, 9,
    11, 10, 11, 20, 10,
  ],
  orbite: [7, 17, 18, 7, 18, 8, 8, 18, 19, 8, 19, 9, 9, 19, 20, 9, 20, 11],
  cote: [
    4, 10, 12, 4, 12, 5, 12, 15, 5, 10, 26, 13, 10, 13, 12, 26, 14, 13, 26, 27, 14, 13, 15, 12, 13, 48, 15, 14, 48, 13, 14, 47,
    48, 27, 47, 14, 27, 42, 47, 42, 43, 46, 42, 46, 47,
  ],
  levre: [33, 35, 32, 32, 35, 34, 35, 36, 34, 35, 37, 36],
  nez: [16, 28, 30],
  narine: [28, 29, 30],
  cou: [
    49, 54, 50, 49, 53, 54, 50, 55, 51, 50, 54, 55, 51, 56, 52, 51, 55, 56, 48, 51, 52, 15, 48, 52, 53, 58, 54, 53, 57, 58, 54,
    59, 55, 54, 58, 59, 55, 60, 56, 55, 59, 60,
  ],
  sousMachoire: [44, 49, 45, 45, 50, 46, 45, 49, 50, 46, 50, 47, 47, 50, 51, 47, 51, 48],
  /* le bord des paupières, du nez vers la tempe : en haut, en bas */
  haut: [17, 18, 19, 20],
  bas: [17, 22, 21, 20],
  /* l'arête du milieu, sans reflet, et ce qui n'est pas pareil à gauche */
  milieu: [0, 1, 6, 16, 28, 29, 33, 35, 37, 39, 41, 44, 49, 53, 57],
  gauche: [[30, -6, -20, 55.0454]],
};
/* ═════════════ LA TÊTE DE DORIANE ═════════════
   Une vraie tête : un crâne, un visage, un cou d'une seule pièce, montrés en aplats comme les mains.
   Repère : x vers l'épaule claire, y vers le haut, z vers nous ; l'œil est en y = 4. Rien n'est dessiné selon l'angle : tout tourne, la lumière reste. */
/* Ce qui se règle dans son visage, de -1 à 1. Zéro partout : le visage relevé sur l'intro. Le film, le jeu et le portrait lisent les mêmes réglages. */
const FIGURE = {
  /* comment elle se tient : son angle dans le jeu (0 de face, 1.57 de profil), la taille de sa tête sur son corps, la profondeur de son crâne derrière, et celle de son visage devant */
  tour: 0.82,
  taille: 0,
  crane: 0,
  relief: 0,
  /* la forme */
  joues: 0,
  machoire: 0,
  menton: 0,
  mentonAvance: 0,
  /* les yeux */
  yeux: 0,
  ouverts: 0,
  ecart: 0,
  avance: 0,
  coin: 0,
  iris: 0,
  /* les sourcils */
  sourcilHaut: 0,
  sourcilDoux: 0,
  sourcilEpais: 0,
  /* le nez */
  nezLong: 0,
  nezAvance: 0,
  nezLarge: 0,
  retrousse: 0,
  /* la bouche */
  bouche: 0,
  levres: 0,
  sourire: 0,
  /* les cheveux noués : de combien ils couvrent ses oreilles (de 0 à 1) */
  oreilles: 0.6,
  /* la peau : le rose des joues, les taches de rousseur (de 0 à 1) */
  rose: 0,
  rousseur: 0,
};
const TETE_DE = F => {
  /* Les couleurs de l'intro : un pan, une couleur, toujours la même. A : le côté clair, B : le côté sombre.
     Le troisième ton est celui de l'ombre portée : sous le menton, sous le bord du chapeau. */
  const pan = (c, ombre = c) => [c, c, ombre];
  const TONS = {
    peauA: pan('#eebb99', '#cb9077'),
    peauB: pan('#cb9077', '#b97b64'),
    coteA: pan('#e0a985', '#cb9077'),
    coteB: pan('#b87c65', '#a0624f'),
    orbiteA: pan('#e4af8c', '#cb9077'),
    orbiteB: pan('#bd846b', '#b97b64'),
    nezA: pan('#f8d2b2'),
    nezB: pan('#b97b64'),
    narine: pan('#a0624f'),
    levre: pan('#ee6644'),
    ligne: pan('#aa6655'),
    pli: pan('#b97b64'),
    marque: pan('#cb9077'),
    roseA: pan('#eba384', '#cb9077'),
    roseB: pan('#c98068', '#b97b64'),
    tacheA: pan('#cf9170', '#b97b64'),
    tacheB: pan('#ad6f59', '#a0624f'),
    cou: pan('#cb9077', '#a0624f'),
    /* « taillé » : chaque facette de la peau prend sa propre lumière. 1 : elle regarde vers le jour ; 2 : elle s'en détourne */
    peauA1: pan('#f6cbac', '#cb9077'),
    peauA2: pan('#e0aa88', '#cb9077'),
    peauB1: pan('#d8a088', '#b97b64'),
    peauB2: pan('#bd8069', '#a0624f'),
    coteA1: pan('#ebb997', '#cb9077'),
    coteA2: pan('#d19875', '#b97b64'),
    coteB1: pan('#c68d76', '#a0624f'),
    coteB2: pan('#a86d57', '#a0624f'),
    cou1: pan('#d8a088', '#a0624f'),
    cou2: pan('#bd8069', '#a0624f'),
    col: pan('#88bbcc'),
    colOmbre: pan('#4488aa'),
    laine: pan('#ee6644', '#cf5538'),
    repli: pan('#aa6655'),
    vide: pan('#000000'),
    sousMachoire: pan('#a0624f'),
    cil: pan('#110022'),
    blanc: pan('#ffddbb'),
    voile: pan('#88bbcc'),
    iris: pan('#225588'),
    irisClair: pan('#4488aa'),
    cheveux: ['#110022', '#110022', '#110022'],
    meche: ['#1c1030', '#110022', '#110022'],
    /* une mèche a deux pentes : celle qui voit la lumière est un peu plus claire */
    lueurA: pan('#2f2c56'),
    brinA: pan('#251b45'),
    creuxA: pan('#180e2d'),
    lueurB: pan('#29234d'),
    brinB: pan('#1f153f'),
    creuxB: pan('#130826'),
    reflet: ['#334455', '#110022', '#110022'],
    lien: ['#334455', '#334455', '#223344'],
    ciré: ['#ffdd66', '#bb8833', '#8a6228'],
    couture: ['#bb8833', '#8a6228', '#8a6228'],
    dessous: ['#8a6228', '#8a6228', '#8a6228'],
  };
  /* ── ses traits ── chaque réglage déplace la peau là où il compte, et s'efface en douceur autour : aucun point ne se détache de ses voisins */
  const SAILLIE = 4 + 5 * F.avance;
  const autour = (v, c, l) => Math.exp(-(((v - c) / l) ** 2));
  const facon = ([x, y, z = 48]) => {
    const u = Math.abs(x),
      bas = doux(12, 34, z); /* le bas du visage, pas le cou */
    let X = u,
      Y = y,
      Z = z;
    /* ce que les cheveux couvrent ne bouge pas : ils ne sauraient pas suivre */
    const decouvert = 1 - doux(31, 41, u);
    const joue = F.joues * autour(y, -19, 15) * doux(8, 24, u) * lp(decouvert, 1, doux(-12, -26, y)) * doux(-20, 12, z);
    X += 3.6 * joue;
    Z += 3 * joue;
    X += u * 0.2 * F.machoire * doux(-14, -32, y) * bas;
    const menton = doux(-37, -46, y) * bas;
    Y -= 5 * F.menton * menton;
    Z += 5 * F.mentonAvance * menton;
    const oeil = autour(Math.hypot((u - 18) / 1.2, y - 4), 0, 14) * decouvert * (1 - doux(12, 19, y));
    X += ((u - 18) * 0.34 * F.yeux + 2.6 * F.ecart) * oeil;
    Y += ((y - 4) * 0.42 * F.yeux - (u - 18) * 0.26 * F.coin) * oeil;
    Z += SAILLIE * oeil * doux(5, 15, u); /* de profil, l'œil est juste derrière la racine du nez */
    const bout = autour(y, -16, 8) * autour(u, 0, 7);
    Y += 4.5 * F.retrousse * bout - 4 * F.nezLong * doux(4, -15, y) * doux(-31, -24, y) * autour(u, 0, 16);
    Z += 6 * F.nezAvance * bout;
    X += 2.6 * F.nezLarge * autour(y, -20, 8) * autour(u, 12, 6);
    const levre = autour(y, -36.5, 6.5) * autour(u, 0, 15) * bas;
    X += u * 0.4 * F.bouche * levre;
    Y += ((y + 35.4) * 0.6 * F.levres + 3.2 * F.sourire * (u / 10) ** 2) * levre;
    return [x < 0 ? -X : X, Y, Z];
  };
  const LUMIERE = { soleil: [-0.8, 0.4, 0.5], ciel: [0, 0.32, 0.95], seuil: [0.4, -0.3] };
  const doux = (a, b, v) => {
    const t = cl((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* ── le visage et le cou ── la moitié dessinée, et son reflet */
  const D = {
      ...TETE_DESSIN,
      P: TETE_DESSIN.P.map(facon),
      gauche: TETE_DESSIN.gauche.map(([i, ...p]) => [i, ...facon(p)]),
    },
    P0 = D.P.map(p => [...p]),
    reflet = D.P.map(([x, y, z], i) => (D.milieu.includes(i) ? i : P0.push([-x, y, z]) - 1));
  for (const [i, ...p] of D.gauche) P0[reflet[i]] = p;
  /* le reflet se lit à l'envers, pour que la peau reste tournée vers nous */
  const triangles = (L, r) => {
    const T = [];
    for (let i = 0; i < L.length; i += 3) T.push(r ? [r[L[i]], r[L[i + 2]], r[L[i + 1]]] : [L[i], L[i + 1], L[i + 2]]);
    return T;
  };
  const DEUX = ['peau', 'cote', 'nez', 'orbite']; /* ceux qui changent de couleur d'un côté à l'autre */
  const PLANS = ['peau', 'cote', 'nez', 'orbite', 'narine', 'levre', 'cou', 'sousMachoire'].flatMap(m => [
    { mat: DEUX.includes(m) ? m + 'A' : m, T: triangles(D[m], reflet) },
    { mat: DEUX.includes(m) ? m + 'B' : m, T: triangles(D[m]) },
  ]);
  /* de combien descend chaque point du bord de la paupière quand elle se ferme */
  const FERME = [1, 2].flatMap(i => {
    const d = D.P[D.bas[i]][1] - D.P[D.haut[i]][1] + 0.6;
    return [
      [D.haut[i], d],
      [reflet[D.haut[i]], d],
    ];
  });

  /* la lumière de chaque facette, comparée à celle de son pan. Relevée une fois sur la tête droite : quand elle tourne, rien ne change de couleur.
     k : à quel point elle est taillée. Peu : seules les plus tournées se détachent ; beaucoup : toutes. */
  const facettes = (() => {
    const JOUR = [0.42, 0.52, 0.74],
      M = new Map();
    const regards = T => {
      if (!M.has(T)) {
        const r = T.map(([a, b, c]) => {
          const [p, q, s] = [P0[a], P0[b], P0[c]],
            u = q.map((v, i) => v - p[i]),
            w = s.map((v, i) => v - p[i]),
            n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
            l = Math.hypot(...n) * (n[2] < 0 ? -1 : 1) || 1;
          return n.reduce((e, v, i) => e + (v / l) * JOUR[i], 0);
        });
        const moyen = r.reduce((e, v) => e + v, 0) / r.length;
        M.set(
          T,
          r.map(v => v - moyen),
        );
      }
      return M.get(T);
    };
    return (mat, T, k) => {
      if (k <= 0.04 || !TONS[mat + '1']) return null;
      const q = lp(0.32, 0.02, Math.min(1, k));
      return regards(T).map(e => (e > q ? mat + '1' : e < -q ? mat + '2' : mat));
    };
  })();
  /* taillé : les pans restent francs. Rond : chaque triangle est coupé en quatre et se gonfle selon ses normales. */
  const norme = q => {
    const l = Math.hypot(...q) || 1;
    return q.map(v => v / l);
  };
  const normales = (P, T) => {
    const N = P.map(() => [0, 0, 0]);
    for (const t of T) {
      const [p, q, r] = t.map(i => P[i]),
        a = q.map((v, i) => v - p[i]),
        b = r.map((v, i) => v - p[i]),
        n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      for (const i of t) for (let k = 0; k < 3; k++) N[i][k] += n[k];
    }
    return N.map(norme);
  };
  const TOUS = PLANS.flatMap(p => p.T);
  const gonfle = (P, k) => {
    const N = normales(P, TOUS),
      Q = P.map(p => [...p]),
      M = new Map();
    const milieu = (a, b) => {
      const c = a < b ? a + '_' + b : b + '_' + a;
      if (!M.has(c)) {
        const p = P[a],
          q = P[b],
          m = p.map((v, i) => (v + q[i]) / 2),
          pr = (s, n) => {
            const d = m.reduce((u, v, i) => u + (v - s[i]) * n[i], 0);
            return m.map((v, i) => v - d * n[i]);
          },
          u = pr(p, N[a]),
          v = pr(q, N[b]);
        /* le haut du front est sous les cheveux : il ne se gonfle pas */
        M.set(c, Q.push(m.map((x, i) => lp(x, (u[i] + v[i]) / 2, m[1] > 14 ? 0 : k * 0.75))) - 1);
      }
      return M.get(c);
    };
    const plans = PLANS.map(({ mat, T }) => ({
      mat,
      T: T.flatMap(([a, b, c]) => {
        const d = milieu(a, b),
          e = milieu(b, c),
          f = milieu(c, a);
        return [
          [a, d, f],
          [d, b, e],
          [f, e, c],
          [d, e, f],
        ];
      }),
    }));
    return { P: Q, plans };
  };

  /* une bande posée sur la peau : les points du dessous, ceux du dessus */
  const bande = (bas, haut) => {
    const P = [],
      T = [];
    bas.forEach((p, i) => {
      P.push(p, haut[i]);
      if (i) T.push([2 * i - 2, 2 * i, 2 * i + 1], [2 * i - 2, 2 * i + 1, 2 * i - 1]);
    });
    return { P, T };
  };
  /* la peau à l'endroit (x,y), vue de face : pour y poser un trait */
  const relief = (x, y) => {
    let m = -99;
    for (const { T } of PLANS)
      for (const [a, b, c] of T) {
        const p = P0[a],
          q = P0[b],
          r = P0[c],
          d = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
        if (Math.abs(d) < 1e-6) continue;
        const u = ((x - p[0]) * (r[1] - p[1]) - (y - p[1]) * (r[0] - p[0])) / d,
          v = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / d;
        if (u >= -0.01 && v >= -0.01 && u + v <= 1.01) m = Math.max(m, p[2] + u * (q[2] - p[2]) + v * (r[2] - p[2]));
      }
    return m;
  };
  /* e : de combien il est au-dessus de la peau. Presque rien : de profil, un trait ne doit pas dépasser du visage. */
  const pose = (mat, bas, haut, e = 0.4) => ({
    mat,
    ...bande(
      ...[bas, haut].map(L =>
        L.map(p => {
          const [x, y] = facon(p);
          return [x, y, relief(x, y) + e];
        }),
      ),
    ),
  });
  /* ce que l'intro dessine par-dessus la peau : l'ombre de la lèvre, le trait de la bouche, le pli et le cerne du côté clair */
  const TRAITS = [
    pose(
      'pli',
      [
        [-5.5, -41],
        [-2, -44],
        [4, -44],
        [7, -41],
      ],
      [
        [-5.5, -41],
        [-2, -41.7],
        [4, -41.7],
        [7, -41],
      ],
    ),
    pose(
      'ligne',
      [
        [-9, -35.4],
        [0, -36.4],
        [10, -35.4],
      ],
      [
        [-9, -35.4],
        [0, -35],
        [10, -35.4],
      ],
    ),
    pose(
      'marque',
      [
        [-28, 10],
        [-21, 12.7],
        [-12, 11.5],
      ],
      [
        [-28, 10],
        [-21, 13.7],
        [-12, 11.5],
      ],
    ),
    pose(
      'marque',
      [
        [-22, -3.8],
        [-15, -4.5],
      ],
      [
        [-23, -2.8],
        [-14, -3.6],
      ],
    ),
  ];
  /* l'oreille : haute comme le nez, du sourcil à la narine, et juste derrière la mâchoire, à mi-chemin entre le front et l'arrière du crâne. Elle penche un peu en arrière.
     z, y : son contour, vu de profil ; elle s'écarte de la tête en allant vers l'arrière. Les cheveux passent sur le haut. */
  const OREILLE = {
    contour: [
      [1, -2],
      [13, -5],
      [10, 11],
      [2, 17],
      [-7, 15],
      [-12, 7],
      [-11, -3],
      [-5, -12],
      [3, -21],
      [10, -19],
    ],
    creux: [
      [6, 5],
      [-1, 10],
      [-7, 5],
      [-6, -3],
      [1, -9],
      [7, -6],
    ],
    ecart: z => 44 + (13 - z) * 0.34,
  };
  const eventail = n => Array.from({ length: n - 2 }, (_, i) => [0, i + 1, i + 2]);
  for (const s of [-1, 1]) {
    const sur = (L, e) => L.map(([z, y]) => [s * (OREILLE.ecart(z) + e), y, z]);
    TRAITS.push(
      { mat: s < 0 ? 'peauA' : 'peauB', P: sur(OREILLE.contour, 0), T: [...eventail(10), [0, 9, 1]] },
      { mat: s < 0 ? 'pli' : 'coteB2', P: sur(OREILLE.creux, 0.8), T: eventail(6) },
    );
  }
  /* du rose aux joues, et des taches de rousseur : posés sur la peau, un pan franc de chaque côté */
  const pastille = (mat, [cx, cy], rx, ry, n, rangs) => {
    const sur = (x, y) => [x, y, relief(x, y) + 0.7],
      P = [sur(cx, cy)],
      T = [];
    for (let k = 1; k <= rangs; k++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          p = (k - 1) * n + 1,
          q = (i + 1) % n;
        P.push(sur(cx + (Math.cos(a) * rx * k) / rangs, cy + (Math.sin(a) * ry * k) / rangs));
        if (k === 1) T.push([0, 1 + i, 1 + q]);
        else T.push([p - n + i, p + i, p + q], [p - n + i, p + q, p - n + q]);
      }
    TRAITS.push({ mat, P, T });
  };
  const ROUSSEUR = [
    [14, -8.5],
    [20, -11],
    [25, -8],
    [17.5, -14.5],
    [29, -12.5],
    [23, -16.5],
    [11, -11.5],
    [31, -8.5],
  ];
  for (const s of [-1, 1]) {
    const cote = s < 0 ? 'A' : 'B';
    if (F.rose > 0.04) pastille('rose' + cote, [s * 23, -13], 5 + 4 * F.rose, 3 + 3.4 * F.rose, 7, 3);
    ROUSSEUR.slice(0, Math.max(0, Math.round(F.rousseur * 8))).forEach(([x, y], i) =>
      pastille('tache' + cote, [s * x, y], 1.05 - (i % 3) * 0.16, 1 - (i % 3) * 0.16, 5, 1),
    );
  }
  /* le sourcil, du nez vers la tempe : x, dessous, dessus. Doux : il se lève du côté du nez. */
  const SOURCIL = [
    [7, 17.5, 17.6],
    [16, 19.2, 22],
    [26, 18, 20.5],
    [32, 15.5, 15.6],
  ].map(([x, b, h]) => {
    const y = 3.4 * F.sourcilHaut + 2.6 * F.sourcilDoux * (1 - (x - 7) / 12.5),
      e = (h - b) * 0.7 * F.sourcilEpais;
    return [x, b + y - e / 2, h + y + e / 2];
  });
  const sourcil = (s, leve) => {
    const f = k => SOURCIL.map(q => [s * q[0], q[k] + leve * (1.3 - q[0] * 0.04), relief(s * q[0], q[k]) + 1.3]);
    return bande(f(1), f(2));
  };
  /* le trait de la paupière, sur son bord : il descend avec elle. Et l'ombre qu'elle fait sur l'œil. */
  const DESSUS = [
      [-0.5, -0.4],
      [0, 1.1],
      [0, 1.4],
      [2, 0.3],
    ],
    DESSOUS = [
      [-0.5, -0.4],
      [0, -0.5],
      [0, -0.7],
      [-0.5, -0.6],
    ];
  const bord = (s, P) => D.haut.map(i => P[s < 0 ? reflet[i] : i]);
  const cils = (s, P) =>
    bande(...[DESSOUS, DESSUS].map(E => bord(s, P).map(([x, y, z], i) => [x + s * E[i][0], y + E[i][1], z + 1])));
  const voile = (s, P) => {
    const L = bord(s, P).slice(1, 3);
    return bande(
      [facon([s * 9.4, 2.2]), ...L.map(([x, y]) => [x, y - 2.6]), facon([s * 27.6, 4.4])].map(p => surOeil(s, p, 0.1)),
      [facon([s * 9.4, 2.3]), ...L.map(([x, y]) => [x, y]), facon([s * 27.6, 4.5])].map(p => surOeil(s, p, 0.1)),
    );
  };

  /* ── l'œil : une boule dans son orbite. L'iris est peint dessus et tourne avec elle. ── */
  const RO = 12 * (1 + 0.36 * F.yeux),
    OEIL = [18 + 2.6 * F.ecart, 4, 47 + SAILLIE * 0.92 - RO],
    IR = (1 + 0.36 * F.yeux) * (1 + 0.28 * F.iris); /* l'iris grandit avec l'œil */
  const surOeil = (s, [x, y], e) => [
    x,
    y,
    OEIL[2] + Math.sqrt(Math.max(0, RO * RO - (x - s * OEIL[0]) ** 2 - (y - OEIL[1]) ** 2)) + e,
  ];
  const boule = (() => {
    const P = [],
      T = [];
    for (let i = 0; i <= 8; i++)
      for (let j = 0; j < 14; j++) {
        const a = (i / 8) * Math.PI,
          b = (j / 14) * TAU;
        P.push([Math.sin(a) * Math.cos(b) * RO, Math.cos(a) * RO, Math.sin(a) * Math.sin(b) * RO]);
        if (i < 8) {
          const q = i * 14 + j,
            r = i * 14 + ((j + 1) % 14);
          T.push([q, r, r + 14], [q, r + 14, q + 14]);
        }
      }
    return { P, T };
  })();
  /* un disque sur la boule : (h,v) où il est, en unités du portrait ; r son rayon ; n ses côtés ; e son avance */
  const disque = (h, v, r, n, e, ry = r) => {
    const sur = (x, y) => [x, y, Math.sqrt(Math.max(0, RO * RO - x * x - y * y)) + e],
      P = [sur(h, v)],
      T = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.3;
      P.push(sur(h + Math.cos(a) * r, v + Math.sin(a) * ry));
      T.push([0, 1 + i, 1 + ((i + 1) % n)]);
    }
    return { P, T };
  };
  const IRIS = [
    ['iris', disque(0.5, 0.7, 4.9 * IR, 12, 0.22)],
    ['irisClair', disque(0.5, 0.7 - 1.5 * IR, 3 * IR, 9, 0.34, 2.6 * IR)],
    ['cil', disque(0.5, 0.9, 2.1 * IR, 8, 0.46)],
    [
      'blanc',
      {
        P: [
          [-1.8, 1.8],
          [-0.3, 1.8],
          [-0.3, 3.3],
          [-1.8, 3.3],
        ].map(([x, y]) => [x, y, Math.sqrt(RO * RO - x * x - y * y) + 0.6]),
        T: [
          [0, 1, 2],
          [0, 2, 3],
        ],
      },
    ],
  ];

  /* les cheveux : coiffures.js */
  /* l'arrière du crâne : à quelle profondeur il va. Plus long, elle aurait la tête d'une autre. */
  const FOND = 0.66 * (1 + 0.3 * F.crane),
    fond = z => (z < -8 ? -8 + (z + 8) * FOND : z);
  /* le devant du visage, plus plat ou plus en avant ; k : de combien, au passage du cou */
  const DEVANT = 1 + 0.32 * F.relief,
    avancer = ([x, y, z], k = 1) => [x, y, z > -8 ? -8 + (z + 8) * lp(1, DEVANT, k) : z],
    reculer = ([x, y, z]) => [x, y, z > -8 ? -8 + (z + 8) / DEVANT : z];
  const COIFFES = Coiffures({ relief, fond, oreilles: F.oreilles });

  /* ── le suroît : une calotte, et un bord court devant, long dans la nuque ── */
  const suroit = (() => {
    const N = 16,
      P = [],
      T = [],
      creux = lp(FOND, 1, 0.42); /* il suit l'arrière de la tête, avec de l'aisance */
    const rang = f => {
      const d = P.length;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
          s = Math.sin(a),
          c = Math.cos(a); /* c = 1 : devant */
        P.push(f(s, c < 0 ? c * creux : c, c));
      }
      return d;
    };
    const coud = (a, b) => {
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        T.push([a + i, b + i, b + j], [a + i, b + j, a + j]);
      }
    };
    const de = (devant, cote, derriere, c) => (c > 0 ? lp(cote, devant, c) : lp(cote, derriere, -c));
    P.push([0, 82, -8]);
    const r0 = rang((s, c) => [s * 9, 81.5, -8 + c * 9]),
      r1 = rang((s, c) => [s * 31, 73, -8 + c * 32]);
    for (let i = 0; i < N; i++) T.push([0, r0 + i, r0 + ((i + 1) % N)]);
    coud(r0, r1);
    const r2 = rang((s, c) => [s * 47, 56, -8 + c * 48]),
      r3 = rang((s, c, tour) => [s * 51, de(47, 36, 28, tour), -8 + c * 54]);
    /* le bord : court et relevé devant, il tombe sur les tempes, et plus encore sur la nuque */
    const r4 = rang((s, c, tour) => [s * 74, de(37, -14, -42, tour), -8 + c * 68]);
    coud(r1, r2);
    coud(r2, r3);
    const calotte = { mat: 'ciré', id: 11, P, T: [...T] };
    T.length = 0;
    coud(r3, r4);
    const bord = { mat: 'ciré', id: 12, P, T: [...T] };
    /* les coutures de la calotte */
    const couture = { mat: 'couture', id: 11, dur: 1, P: [], T: [] };
    for (let i = 0; i < N; i += 2)
      for (const [a, b] of [
        [r0 + i, r1 + i],
        [r1 + i, r2 + i],
        [r2 + i, r3 + i],
      ]) {
        const n = couture.P.length;
        for (const k of [a, b])
          for (const e of [-0.9, 0.9]) {
            const [x, y, z] = P[k],
              u = (i / N) * TAU;
            couture.P.push([x * 1.012 + Math.cos(u) * e, y + 0.5, -8 + (z + 8) * 1.012 - Math.sin(u) * e]);
          }
        couture.T.push([n, n + 2, n + 3], [n, n + 3, n + 1]);
      }
    /* ce qui est dessous y reste : un point plus large que le suroît, à sa hauteur, est ramené dedans */
    const dedans = ([x, y, z]) => {
      const prof = z + 8 < 0 ? creux : 1,
        c = (z + 8) / prof / (Math.hypot(x, (z + 8) / prof) || 1),
        haut = de(47, 36, 28, c),
        bas = de(37, -14, -42, c);
      if (y <= bas) return [x, y, z];
      const k = cl((haut - y) / (haut - bas), 0, 1),
        l = Math.hypot(x / (lp(51, 74, k) - 4), (z + 8) / (lp(54, 68, k) * prof - 4));
      return l <= 1 ? [x, y, z] : [x / l, y, (z + 8) / l - 8];
    };
    return { calotte, bord, couture, dedans, ourlet: Array.from({ length: N }, (_, i) => P[r4 + i]) };
  })();

  /* ── autour du cou ── le col, le tour de cou, et la place du buste. Même repère que le dessin du corps : y vers le bas. */
  const bas = ([x, y, z]) => [x, -(y + 3), z];
  const anneaux = (L, n, f) => {
    const P = [],
      T = [];
    L.forEach((_, k) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        P.push(bas(f(k, Math.sin(a), Math.cos(a))));
        if (!k) continue;
        const p = (k - 1) * n + i,
          q = (k - 1) * n + ((i + 1) % n);
        T.push([p, p + n, q + n], [p, q + n, q]);
      }
    });
    return { P, T };
  };
  /* le buste est dessiné à plat, avant. Ici il n'a pas de couleur : il cache seulement ce qui passe derrière lui, les cheveux du dos et la base du cou. */
  const BUSTE = [
    [16, 69, 84, -14, 6],
    [44, 76, 88, -18, 14],
    [72, 84, 92, -14, 18],
    [80, 98, 104, -22, 24],
    [72, 140, 140, -26, 34],
  ];
  /* le même, vu comme un obstacle : hauteur, demi-largeur, dos, poitrine */
  const CORPS = BUSTE.map(([x, y, av, a, b]) => [-(y + 3), x, -a, b]);
  const buste = anneaux(BUSTE, 12, (k, s, c) => {
    const [x, y, av, a, b] = BUSTE[k];
    return [x * s, c > 0 ? lp(y, av, c * c) : y, c > 0 ? c * b : -c * a];
  });
  /* le tour de cou : une bande de laine, un repli dessous */
  const LAINE = [
    [25, 58, 58, 13, 15],
    [30, 55, 55, 18, 24],
    [38, 70, 78, 31, 25],
    [31, 76, 90, 34, 23],
  ];
  const laine = anneaux(LAINE, 16, (k, s, c) => {
    const [x, y, av, a, b] = LAINE[k];
    return [x * s, c > 0 ? lp(y, av, c) : y, -4 + c * (c > 0 ? a : b)];
  });
  const RAPIECE = [
    [4, 57],
    [14, 62],
    [8, 73],
    [2, 66],
  ].map(([x, y]) => bas([x, y, -4 + lp(18, 31, (y - 55) / 22) * Math.sqrt(1 - (x / 36) ** 2) + 1.5]));
  /* un pan plat : ses bords s'arrondissent avec le réglage */
  const pan3 = L => {
    let P = L.map(bas);
    if (TAILLE > 0.04)
      for (let n = 0; n < 2; n++)
        P = P.flatMap((p, i) => {
          const q = P[(i + 1) % P.length],
            k = 0.27 * Math.min(1, TAILLE);
          return [p.map((v, j) => lp(v, q[j], k)), q.map((v, j) => lp(v, p[j], k))];
        });
    return { P, T: P.slice(2).map((_, i) => [0, i + 1, i + 2]) };
  };
  const COL_CHEMISE = [-1, 1].flatMap(s => [
    [
      'col',
      [
        [s * 17, 63, 0],
        [s * 29.5, 73, 16],
        [s * 14.5, 100, 38],
        [-s * 0.6, 87.5, 34],
      ],
    ],
    ...(s < 0
      ? [
          [
            'colOmbre',
            [
              [s * 23.5, 69, 9.6],
              [s * 29, 73.4, 17],
              [s * 14.5, 99.3, 39],
              [s * 10, 95.6, 38.2],
            ],
          ],
        ]
      : []),
  ]);

  /* ── la pose ── la tête tourne sur le cou, le cou suit à moitié, sa base reste au corps : la même règle pour chaque point de la peau */
  const PIVOT = [0, -34, -14];
  const tourne = (yaw, lever, [px, py, pz]) => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      k = Math.cos(lever),
      n = Math.sin(lever);
    return ([x, y, z]) => {
      const X = x - px,
        Y = y - py,
        Z = z - pz,
        w = Z * c - X * s;
      return [px + X * c + Z * s, py + Y * k + w * n, pz + w * k - Y * n];
    };
  };

  /* le chemin inverse : d'un point de la vue à sa place sur la tête droite */
  const detourne = (yaw, lever, [px, py, pz]) => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      k = Math.cos(lever),
      n = Math.sin(lever);
    return ([x, y, z]) => {
      const X = x - px,
        Y = y - py,
        Z = z - pz,
        w = Y * n + Z * k;
      return [px + X * c - w * s, py + Y * k - Z * n, pz + X * s + w * c];
    };
  };

  /* o : les mêmes réglages que PORTRAIT ; coiffure : voir coiffures.js · vent : de gauche à droite · t, etat : le temps, et la mémoire des mèches */
  function tete(g, o) {
    const E = (o.yeux ?? 1) * (1 + 0.22 * F.ouverts),
      sc = o.sourcils || 0,
      cire = o.tenue === 'cire',
      a = o.tete || 0,
      b = o.corps || 0,
      tourneTete = tourne(a, o.lever || 0, PIVOT),
      H = p => tourneTete(avancer(p)),
      B = tourne(b, 0, [0, -80, -6]);
    /* entre la tête et le corps, chaque hauteur prend sa part des deux */
    const entre = (haut, bas) => p => {
      const t = doux(bas, haut, p[1]);
      if (t >= 1) return H(p);
      const c = B(p);
      if (t <= 0) return c;
      const q = tourne(lp(b, a, t), (o.lever || 0) * t, PIVOT)(avancer(p, t));
      const u = doux(0, 0.45, t);
      return [lp(c[0], q[0], u), lp(c[1], q[1], u), lp(c[2], q[2], u)];
    };
    const cou0 = entre(-58, -96),
      /* sous le col, la nuque n'est pas plus profonde que la chemise : quand elle se tourne, le cou reste dedans */
      cou = ([x, y, z]) => cou0([x, y, Math.max(z, lp(z, -14, doux(-70, -88, y)))]),
      suivre = entre(-20, -100);
    /* les cheveux font le tour de ce qu'elle porte au cou, ils ne le traversent pas */
    const R = cire ? [40, 33, 27] : [31, 28, 20],
      B1 = tourne(-b, 0, [0, -80, -6]);
    const contourner = (p, g) => {
      const k = doux(-44, -56, p[1]) * doux(-104, -92, p[1]);
      if (!k) return p;
      const [x, y, z] = B1(p),
        l = Math.hypot(x / (R[0] + g), (z + 4) / (R[z > -4 ? 1 : 2] + g));
      if (l >= 1) return p;
      const f = lp(1, 1 / Math.max(l, 0.35), k);
      return B([x * f, y, (z + 4) * f - 4]);
    };
    /* les épaules et la poitrine arrêtent les cheveux : cote 1, ils passent devant ; -1, derrière. Jamais dedans. */
    const dehors = (p, e, cote) => {
      const [x, y, z] = B1(p),
        u = Math.abs(x);
      if (y > CORPS[0][0]) return p;
      let i = 1;
      while (i < CORPS.length - 1 && CORPS[i][0] > y) i++;
      const [h, g] = [CORPS[i - 1], CORPS[i]],
        k = cl((h[0] - y) / (h[0] - g[0]), 0, 1),
        [l, ar, av] = [1, 2, 3].map(c => lp(h[c], g[c], k));
      if (u >= l + e) return p;
      const m = Math.sqrt(1 - (u / (l + e)) ** 2) * ((cote > 0 ? av : ar) + e);
      return cote * z >= m ? p : B([x, y, cote * m]);
    };
    const S = [];
    {
      const P = P0.map(p => [...p]);
      for (const [i, d] of FERME) P[i][1] += d * (1 - E);
      const V = TAILLE > 0.04 ? gonfle(P, TAILLE) : { P, plans: PLANS },
        Q = V.P.map(cou);
      for (const { mat, T } of V.plans) S.push({ mat, id: 1, P: Q, T, mats: facettes(mat, T, -TAILLE) });
      for (const s of [-1, 1])
        for (const q of [sourcil(s, sc), cils(s, P)]) S.push({ mat: 'cil', id: 1, dur: 1, P: q.P.map(H), T: q.T });
      for (const s of [-1, 1]) {
        /* de profil, l'œil qu'on voit s'ouvre un peu vers nous : sinon, son iris se perd sur la tranche */
        const regard = tourne(
            Math.asin(cl((o.reg || 0) / RO, -0.6, 0.6)) + s * 0.55 * doux(0.75, 1.5, Math.abs(a)),
            0,
            [0, 0, 0],
          ),
          pose = ([x, y, z]) => H([s * OEIL[0] + x, OEIL[1] + y, OEIL[2] + z]);
        /* paupière baissée : on ne voit plus la boule, seulement la peau tendue dessus */
        S.push({ mat: E > 0.12 ? 'blanc' : s < 0 ? 'peauA' : 'peauB', id: 1, P: boule.P.map(pose), T: boule.T });
        if (E <= 0.12) continue;
        for (const [mat, d] of IRIS) S.push({ mat, id: 1, P: d.P.map(p => pose(regard(p))), T: d.T });
        const v = voile(s, P);
        S.push({ mat: 'voile', id: 1, P: v.P.map(H), T: v.T });
      }
      /* les cheveux, tels que le vent et ses mouvements les ont laissés */
      S.push(
        ...COIFFES.formes(o, {
          H,
          suivre,
          contourner,
          Hi: p => reculer(detourne(a, o.lever || 0, PIVOT)(p)),
          dehors,
          dedans: o.chapeau ? suroit.dedans : null,
        }),
      );
      for (const q of TRAITS) S.push({ mat: q.mat, id: 1, P: q.P.map(H), T: q.T });
      S.push({ mat: 'vide', id: 60, sansOmbre: 1, P: buste.P.map(B), T: buste.T });
      if (cire) {
        const Q = laine.P.map(B),
          n = laine.T.length / 3;
        S.push({ mat: 'laine', mats: laine.T.map((_, i) => (i < 2 * n ? 'laine' : 'repli')), id: 50, P: Q, T: laine.T });
        S.push({
          mat: 'repli',
          id: 50,
          dur: 1,
          P: RAPIECE.map(B),
          T: [
            [0, 1, 2],
            [0, 2, 3],
          ],
        });
      } else if (o.col !== 0)
        COL_CHEMISE.forEach(([mat, L], i) => {
          const q = pan3(L);
          S.push({ mat, id: 50 + (i > 1 ? 1 : 0), dur: 1, sansOmbre: 1, P: q.P.map(B), T: q.T });
        });
      if (o.chapeau) {
        const { calotte, bord, couture } = suroit,
          Q = calotte.P.map(H);
        for (const f of [calotte, couture]) S.push({ ...f, P: f.P.map(H) });
        /* le bord n'a pas d'épaisseur : selon le côté qu'il nous montre, c'est le dessus ou le dessous */
        const dessus = ([a, b, c]) => (Q[b][0] - Q[a][0]) * (Q[c][1] - Q[a][1]) > (Q[b][1] - Q[a][1]) * (Q[c][0] - Q[a][0]);
        S.push({ ...bord, P: Q, mats: bord.T.map(t => (dessus(t) ? 'ciré' : 'dessous')) });
      }
    }
    const w = 264,
      h = 230,
      M = g.getTransform(),
      e = Math.min(4, Math.hypot(M.a, M.b)),
      teintes = o.teinte ? Object.fromEntries(Object.entries(TONS).map(([k, v]) => [k, v.map(o.teinte)])) : TONS,
      img = Aplat.dessiner(S, {
        R: [1, 0, 0, 0, 1, 0, 0, 0, 1],
        centre: [0, -15, 0],
        echelle: e,
        w: w * e,
        h: h * e,
        ss: 2,
        tons: teintes,
        ...LUMIERE,
        decal: 1.2,
        rayon: 170,
        prof: 400,
        trait: 1.1 * e,
        bord: 1.5 * e,
        chair: 1,
        vide: 'vide',
      });
    if (img) g.drawImage(img, -w / 2, 15 - h / 2, w, h);
  }
  tete.COIFFURES = COIFFES.LISTE;
  /* le bas du suroît, du côté qu'on voit, quand sa tête est tournée de a : de la nuque au front */
  tete.ourlet = a =>
    suroit.ourlet
      .map(p => tourne(a, 0, PIVOT)(avancer(p)))
      .filter(p => p[2] > -12)
      .sort((p, q) => p[0] - q[0])
      .map(([x, y]) => [x, -y]);
  return tete;
};
let TETE = TETE_DE(FIGURE);
/* change ses réglages, et refait sa tête */
const remodeler = (reglages = {}) => {
  Object.assign(FIGURE, reglages);
  TETE = TETE_DE(FIGURE);
  uneTete.oublier();
};

/* sa tête, à la taille du jeu : peinte une fois par angle, puis gardée. L'origine est entre les deux oreilles, comme celle du corps.
   a : de combien elle se tourne, 0 de face ; sens : -1 quand tout le corps est retourné, pour que la lumière reste du même côté */
const uneTete = (() => {
  const peintes = new Map(),
    PAS = 0.085,
    [w, h] = [264, 230],
    hexa = c => (typeof c === 'string' ? c : '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')),
    nuit = c => {
      const n = parseInt(c.slice(1), 16);
      return hexa([lp(n >> 16, 14, 0.52), lp((n >> 8) & 255, 26, 0.52), lp(n & 255, 52, 0.46)]);
    };
  const peindreLaTete = ({ a, cire = 0, lit = 1, sens = 1, ferme = 0, peur = 0 }) => {
    const M = G.getTransform(),
      s = uneTete.echelle(),
      e = Math.min(5, Math.ceil(Math.hypot(M.a, M.b) * s * 6) / 4),
      tour = Math.round((sens < 0 ? -a : a) / PAS),
      jour = TEINTE ? c => hexa(TEINTE(c)) : lit ? null : nuit,
      effroi = Math.round(peur * 2) / 2,
      cle = [tour, cire ? 1 : 0, ferme ? 1 : 0, effroi, lit ? 1 : 0, e, TEINTE ? jour('#eebb99') : ''].join();
    let c = peintes.get(cle);
    if (!c) {
      c = document.createElement('canvas');
      c.width = w * e;
      c.height = h * e;
      const g = c.getContext('2d');
      g.setTransform(e, 0, 0, e, c.width / 2, c.height / 2 - 15 * e);
      TETE(g, {
        coiffure: COIFFURE.cle,
        chapeau: cire ? 1 : 0,
        tenue: 'chemise',
        tete: tour * PAS,
        corps: tour * PAS * 0.8,
        lever: 0,
        yeux: ferme ? 0 : 0.95 + effroi * 0.1,
        sourcils: effroi,
        reg: 0,
        vent: 0,
        t: 0,
        col: 0,
        natte: 0,
        reflet: 0,
        teinte: jour,
      });
      if (peintes.size > 90) peintes.delete(peintes.keys().next().value);
      peintes.set(cle, c);
    }
    G.save();
    G.scale(sens * s, s);
    G.imageSmoothingQuality = 'high';
    G.drawImage(c, -w / 2, 15 - h / 2, w, h);
    G.restore();
  };
  return Object.assign(peindreLaTete, {
    /* une unité du portrait, sur son corps du jeu */
    echelle: () => 0.125 * (1 + 0.16 * FIGURE.taille),
    oublier: () => peintes.clear(),
    /* le suroît, posé une deuxième fois : ce qui sort de dessous n'est pas peint dessus */
    recouvrir(o) {
      const L = TETE.ourlet(o.a).map(p => p.map(v => v * uneTete.echelle())),
        [x0, y0] = L[0],
        [x1] = L.at(-1);
      G.save();
      G.beginPath();
      G.moveTo(x0 - 2, y0 + 0.5);
      for (const p of L) G.lineTo(...p);
      for (const p of [
        [x1 + 2, -16],
        [x0 - 2, -16],
      ])
        G.lineTo(...p);
      G.clip();
      uneTete(o);
      G.restore();
    },
  });
})();
