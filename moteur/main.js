/* ═════════════ SA VRAIE MAIN ═════════════
   Un modèle anatomique : la peau d'une main, portée par ses os (d'après « generic-hand », WebXR Input Profiles, licence MIT).
   Repère, en centimètres : le poignet en 0, les doigts vers +y, la paume vers +z, le pouce vers +x. C'est une main droite.
   Une pose dit les angles de ses articulations, en degrés :
     pouce : [flexion à la base, écart, rotation, première, deuxième] · doigts : quatre fois [flexion, écart, deuxième, troisième] */
/* ce qu'on peut régler de son bras, partout à la fois. En centimètres et en degrés. */
const MEMBRE = {
  avantBras: 24, // du poignet au coude
  bras: 32, // du coude à l'épaule
  pli: 21.5, // de combien son coude plie, en plus de ce que le geste demande : son corps s'approche ou s'éloigne d'autant
  ecart: 67.5, // un bras tendu devant soi : 0, le coude pend tout droit ; 90, il est à l'horizontale
  coude: 7.5, // la longueur sur laquelle il tourne : court, il casse ; long, il s'arrondit
  pointe: 1.86, // de combien l'os ressort, quand il est plié
  largeur: 1.1, // celle de sa manche, après le poignet
  poignet: 20.5, // de combien son poignet plie, au plus : au-delà, c'est le coude qui suit. À 0, sa main prolonge son avant-bras
  paume: 0, // de combien il plie en plus vers la paume ; moins, vers le dos de la main
  pouce: 0, // et vers le pouce ; moins, vers le petit doigt
  cote: 4, // son épaule, plus à gauche ou plus à droite que le geste ne la met
  haut: 1, // plus bas, ou plus haut
};
/* pour les régler : [la mesure, son nom, de combien à combien, l'unité] */
const MESURES_DU_BRAS = [
  [
    'Son poignet',
    [
      ['poignet', 'Angle', 0, 60, '°'],
      ['paume', 'Dos, paume', -45, 45, '°'],
      ['pouce', 'Petit doigt, pouce', -45, 45, '°'],
    ],
  ],
  [
    'Son coude',
    [
      ['pli', 'Angle', -60, 60, '°'],
      ['coude', 'Longueur', 2, 16, 'cm'],
      ['ecart', 'Écart', 0, 140, '°'],
      ['pointe', 'Pointe', 0, 4, 'cm'],
    ],
  ],
  [
    'Ses longueurs',
    [
      ['avantBras', 'Avant-bras', 14, 32, 'cm'],
      ['bras', 'Bras', 16, 40, 'cm'],
    ],
  ],
  [
    'Son épaule',
    [
      ['cote', 'Gauche, droite', -25, 25, 'cm'],
      ['haut', 'Bas, haut', -15, 15, 'cm'],
    ],
  ],
  ['Sa manche', [['largeur', 'Largeur', 0.6, 1.4, '%']]],
];
/* une mesure, écrite : « 23,5 cm », « +10° », « 90 % » */
const mesurer = (v, unite, signe) =>
  unite === '%'
    ? `${Math.round(v * 100)} %`
    : `${signe && v > 0 ? '+' : ''}${String(Math.round(v * 100) / 100).replace('.', ',')}${unite === '°' ? '' : ' '}${unite}`;
const VraieMain = (() => {
  const { O, axes, rayons, ...PEAUX } = MODELE_DE_MAIN;
  const PEAU = {};
  for (const [nom, q] of Object.entries(PEAUX)) {
    const n = q.P.length / 3,
      P = Float32Array.from(q.P, v => v / 100),
      J = q.J,
      T = Array.from({ length: q.T.length / 3 }, (_, i) => [q.T[i * 3], q.T[i * 3 + 1], q.T[i * 3 + 2]]),
      vois = Array.from({ length: n }, () => new Set()),
      N = new Float32Array(n * 3);
    for (const t of T) {
      const [A, B, C] = t.map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]),
        m = v3.x(v3.s(B, A), v3.s(C, A));
      t.forEach((i, k) => {
        vois[i].add(t[(k + 1) % 3]).add(t[(k + 2) % 3]);
        for (let c = 0; c < 3; c++) N[i * 3 + c] += m[c];
      });
    }
    /* vers où la peau s'épaissit : dehors. Un ongle, un pli suivent la peau qui les porte. */
    for (let i = 0; i < n; i++) {
      const m = nom === 'ongles' ? axes[J[i * 4]][1] : nom === 'plis' ? [0, 0, 1] : v3.n([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]);
      for (let c = 0; c < 3; c++) N[i * 3 + c] = m[c];
    }
    PEAU[nom] = { n, P, N, J, W: Float32Array.from(q.W, v => v / 255), T, vois: vois.map(s => [...s]) };
  }
  /* tourner de a autour de l'axe u, qui passe par c : [les neuf termes, puis le déplacement] */
  const autour = ([x, y, z], a, c) => {
    const k = Math.cos(a),
      s = Math.sin(a),
      q = 1 - k,
      R = [
        k + x * x * q,
        x * y * q - z * s,
        x * z * q + y * s,
        y * x * q + z * s,
        k + y * y * q,
        y * z * q - x * s,
        z * x * q - y * s,
        z * y * q + x * s,
        k + z * z * q,
      ],
      r = M3.v(R, c);
    return { R, d: v3.s(c, r) };
  };
  const puis = (A, B) => ({ R: M3.mul(A.R, B.R), d: v3.a(M3.v(A.R, B.d), A.d) });
  const FIXE = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], d: [0, 0, 0] };
  /* où sont ses os, dans cette pose : un déplacement par os, depuis le repos */
  function os({ pouce, doigts }) {
    const M = Array(25).fill(FIXE);
    /* axes[j] : [celui qui plie, celui du dos, celui du doigt vers le poignet] */
    const plier = (j, a) => autour(axes[j][0], -rad(a), O[j]),
      ecarter = (j, a) => autour(axes[j][1], rad(a), O[j]),
      vriller = (j, a) => autour(axes[j][2], rad(a), O[j]);
    const [f, e, r, a, b] = pouce;
    M[1] = puis(puis(ecarter(1, e), plier(1, f)), vriller(1, r));
    M[2] = puis(M[1], plier(2, a));
    M[3] = M[4] = puis(M[2], plier(3, b));
    doigts.forEach(([f, e, a, b], i) => {
      const j = 6 + i * 5;
      M[j] = puis(ecarter(j, e), plier(j, f));
      M[j + 1] = puis(M[j], plier(j + 1, a));
      M[j + 2] = M[j + 3] = puis(M[j + 1], plier(j + 2, b));
    });
    return M;
  }
  /* la peau suit les os : chaque point, ses quatre os les plus proches. chair : de combien elle est plus épaisse, en centimètres */
  function peau(nom, M, { mat = 'peau', id = 0, doux, dur, chair = 0 } = {}) {
    const { n, P, N, J, W, T, vois } = PEAU[nom],
      F = { mat, id, T, doux, dur, vois, P: [] };
    for (let i = 0; i < n; i++) {
      const x = P[i * 3] + N[i * 3] * chair,
        y = P[i * 3 + 1] + N[i * 3 + 1] * chair,
        z = P[i * 3 + 2] + N[i * 3 + 2] * chair;
      let a = 0,
        b = 0,
        c = 0;
      for (let k = i * 4; k < i * 4 + 4; k++) {
        const w = W[k];
        if (!w) continue;
        const { R, d } = M[J[k]];
        a += w * (R[0] * x + R[1] * y + R[2] * z + d[0]);
        b += w * (R[3] * x + R[4] * y + R[5] * z + d[1]);
        c += w * (R[6] * x + R[7] * y + R[8] * z + d[2]);
      }
      F.P.push([a, b, c]);
    }
    return F;
  }
  /* ── son bras ── la main, le poignet, l'avant-bras, le coude et le bras suivent une seule courbe, et la manche avec eux. Chaque os a sa longueur (MEMBRE), d'après celle de sa main : c'est le coude qui plie pour que sa main arrive où il faut.
     { pose, R, d : où est sa main · epaule : où est son épaule } · manche : 'chemise' ou 'cire' · chair, ongles, plis, nom, dur : sa peau */
  const AISE = rad(70), // un poignet ne plie jamais davantage
    REPLI = [rad(10), rad(140)], // un coude n'est jamais tout à fait droit, ni refermé
    DEPART = 1.1, // là où la main finit, au-dessus du pli du poignet
    POIGNET = 6.5, // la longueur sur laquelle le poignet plie
    PLACEE = [23.5, 29]; // un geste dit où est son épaule, pour un bras de cette taille. Plus long ou plus court, le coude garde son angle, et c'est elle qui se déplace
  const MANCHE = {
    /* le revers, en centimètres sous la main. Le tissu : 0 à la fin du revers, 1 au coude, 2 à l'épaule. Puis, de combien il est large. Il bâille un peu : le poignet s'y voit entrer. */
    chemise: {
      bord: 'revers',
      revers: [
        [2.5, 2.62],
        [2.6, 2.78],
        [4.9, 2.86],
        [5.1, 2.7],
      ],
      tissu: [
        [0, 2.72],
        [0.048, 3.02],
        [0.116, 2.86],
        [0.212, 3.14],
        [0.296, 2.98],
        [0.444, 3.24],
        [0.63, 3.4],
        [0.741, 3.72],
        [0.825, 3.5],
        [0.91, 3.86],
        [0.984, 3.62],
        [1.038, 3.96],
        [1.086, 3.7],
        [1.155, 4.05],
        [1.241, 3.95],
        [1.466, 4.3],
        [1.81, 4.7],
        [1.931, 4.1],
        [1.99, 2.4],
        [1.997, 0.3],
      ],
    },
    cire: {
      bord: 'cire',
      revers: [
        [2.1, 3.06],
        [2.2, 3.22],
        [3.3, 3.26],
        [3.4, 3.12],
      ],
      tissu: [
        [0, 3.12],
        [0.089, 3.34],
        [0.167, 3.14],
        [0.276, 3.52],
        [0.365, 3.3],
        [0.512, 3.66],
        [0.655, 3.76],
        [0.759, 4.14],
        [0.837, 3.86],
        [0.916, 4.3],
        [0.985, 4],
        [1.038, 4.4],
        [1.086, 4.1],
        [1.155, 4.5],
        [1.241, 4.36],
        [1.466, 4.7],
        [1.81, 5.1],
        [1.931, 4.5],
        [1.99, 2.6],
        [1.997, 0.3],
      ],
    },
  };
  const angle = (a, b) => Math.acos(cl(v3.d(a, b), -1, 1));
  /* où vont ses deux os, du poignet à l'épaule : [vers où part l'avant-bras, vers où part le bras]. Trop loin ou trop près, c'est son corps qui suit. */
  function membre({ R, d, epaule }) {
    const bas = [-R[1], -R[4], -R[7]],
      /* le poignet plie en son milieu */
      W = v3.a(v3.a(M3.v(R, [0, DEPART, 0]), d), v3.m(bas, POIGNET / 2)),
      a = MEMBRE.avantBras - POIGNET / 2,
      b = MEMBRE.bras,
      vers = v3.s(v3.a(epaule, [MEMBRE.cote, MEMBRE.haut, 0]), W),
      u = v3.n(vers),
      [a0, b0] = [PLACEE[0] - POIGNET / 2, PLACEE[1]],
      /* de combien le coude plie, pour que les deux bouts se rejoignent */
      plie = cl(Math.acos(cl((v3.d(vers, vers) - a0 * a0 - b0 * b0) / (2 * a0 * b0), -1, 1)) + rad(MEMBRE.pli), ...REPLI),
      D = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(plie)),
      c = (a * a + D * D - b * b) / (2 * a * D),
      e = rad(MEMBRE.ecart),
      tombe = [Math.sin(e), -Math.cos(e), 0],
      pend = v3.n(v3.s(tombe, v3.m(u, v3.d(tombe, u)))),
      f = v3.a(v3.m(u, c), v3.m(pend, Math.sqrt(1 - c * c))),
      /* dans le repère de sa main : de combien l'avant-bras s'en écarte, vers le pouce et vers la paume */
      [x, , z] = M3.v(M3.t(R), f),
      casse = Math.min(angle(bas, f), rad(MEMBRE.poignet)) / (Math.hypot(x, z) || 1),
      [p, q] = [x * casse + rad(MEMBRE.pouce), z * casse + rad(MEMBRE.paume)],
      tourne = Math.hypot(p, q) || 1e-6,
      reste = Math.min(tourne, AISE),
      avant = M3.v(R, [(p / tourne) * Math.sin(reste), -Math.cos(reste), (q / tourne) * Math.sin(reste)]);
    return [avant, v3.n(v3.s(v3.a(W, v3.m(u, D)), v3.a(W, v3.m(avant, a))))];
  }
  /* son bras, tous les demi-centimètres : où l'on est, et le repère du bras à cet endroit. Rend de quoi le lire à u centimètres sous la main, et de quel côté pointe le coude. */
  const PAS = 0.5;
  function courbe(main) {
    const { R, d } = main,
      bas = [-R[1], -R[4], -R[7]],
      [avant, haut] = membre(main),
      pli = (x, y) => [v3.n(v3.x(x, y)), angle(x, y)],
      [n, A] = pli(bas, avant),
      [m, B] = pli(avant, haut),
      K = [];
    let c = v3.a(M3.v(R, [0, DEPART, 0]), d);
    for (let u = 0; u <= MEMBRE.avantBras + MEMBRE.bras; u += PAS) {
      const k = cl((u - MEMBRE.avantBras) / MEMBRE.coude + 0.5, 0, 1),
        T = autour(n, A * ease(Math.min(1, u / POIGNET)), [0, 0, 0]).R,
        Q = M3.mul(M3.mul(autour(m, B * ease(k), [0, 0, 0]).R, T), R);
      K.push([c, Q]);
      c = v3.a(c, v3.m([-Q[1], -Q[4], -Q[7]], PAS));
    }
    return {
      le(u) {
        const i = Math.min(K.length - 2, Math.floor(u / PAS)),
          k = u / PAS - i,
          [p, P] = K[i],
          [q, Q] = K[i + 1];
        return [v3.l(p, q, k), P.map((v, j) => v + (Q[j] - v) * k)];
      },
      pointe: v3.m(v3.n(v3.s(avant, haut)), Math.sin(B / 2)),
    };
  }
  function bras(main, { manche = 'chemise', nom = 'lisse', dur, chair, ongles, plis } = {}) {
    const M = os(main.pose),
      { R, d } = main,
      { le, pointe } = courbe(main),
      poser = F => ({
        ...F,
        P: F.P.map(([x, y, z]) => {
          const t = DEPART - y;
          if (t <= 0) return v3.a(M3.v(R, [x, y, z]), d);
          /* le moignon du modèle s'allonge, pour entrer dans la manche */
          const [c, Q] = le(t + 0.18 * t * t * t);
          return v3.a(c, M3.v(Q, [x, 0, z]));
        }),
      }),
      /* un tube autour du bras ; l'étoffe pèse : elle touche le dessus du poignet, et bâille dessous */
      gaine = (mat, L, id, serre = 0) => {
        const F = Forme(mat, id),
          n = dur ? 9 : 18;
        L.forEach(([u, r], i) => {
          const [c, Q] = le(u),
            o = [c[0], c[1] - (r - 2.15) * 0.55, c[2]],
            /* plié, son coude pointe sous l'étoffe */
            saillie = MEMBRE.pointe * Math.exp(-(((u - MEMBRE.avantBras) / 2.4) ** 2));
          for (let k = 0; k < n; k++) {
            const a = ((k + (i % 2) * 0.5) / n) * TAU,
              X = Math.cos(a) * (r - serre),
              Z = Math.sin(a) * (r - serre) * 0.84,
              q = [Q[0] * X + Q[2] * Z, Q[3] * X + Q[5] * Z, Q[6] * X + Q[8] * Z];
            F.P.push(v3.a(v3.a(o, q), v3.m(pointe, saillie * Math.max(0, v3.d(v3.n(q), pointe)))));
          }
          if (!i) return;
          for (let k = 0; k < n; k++) {
            const A = (i - 1) * n + k,
              B = (i - 1) * n + ((k + 1) % n),
              C = i * n + k,
              D = i * n + ((k + 1) % n);
            if (i % 2) F.T.push([A, B, C], [B, D, C]);
            else F.T.push([A, D, C], [A, B, D]);
          }
        });
        F.dur = dur;
        return F;
      },
      { bord, revers, tissu } = MANCHE[manche],
      debut = revers.at(-1)[0] - 0.4,
      /* le tissu s'étire avec ses os ; il prend sa largeur en quittant le poignet */
      long = tissu.map(([q, r]) => [
        q < 1 ? lp(debut, MEMBRE.avantBras, q) : MEMBRE.avantBras + (q - 1) * MEMBRE.bras,
        r * lp(1, MEMBRE.largeur, Math.min(1, q * 3)),
      ]),
      L = [poser(peau(nom, M, { chair, doux: dur ? 0 : 1, dur }))];
    if (ongles) L.push(poser(peau('ongles', M, { mat: 'ongle', chair })));
    if (plis) L.push(poser(peau('plis', M, { mat: 'pli', chair })));
    const fond = gaine('creux', [revers[0], revers[2], [revers[2][0] + 1.5, 0.3]], 32, 0.12);
    return [...L, gaine(bord, revers, 31), gaine(manche, long, 30), fond];
  }

  /* ── le geste ── où en est sa main à l'instant t, pour prendre un objet qui est en d, tourné de R.
     temps : { part, touche, lache, loin } · epaule : où est son épaule · dessus : elle arrive par le dessus */
  const DETENTE = { pouce: [8, -14, -6, 18, 22], doigts: [0, 1, 2, 3].map(i => [22 + i * 4, [-4, 0, 5, 11][i], 34 + i * 2, 20]) };
  const mele = (A, B, k) => ({
    pouce: A.pouce.map((v, i) => lp(v, B.pouce[i], k(4))),
    doigts: A.doigts.map((q, i) => q.map((v, j) => lp(v, B.doigts[i][j], k(i)))),
  });
  const pente = (t, a, b) => ease(cl((t - a) / (b - a), 0, 1));
  function geste(t, { prise, R, d, temps, epaule, dessus }) {
    const p = PRISES_DE_MAIN[prise],
      { part, touche, lache = 1e9, loin = 1e9 } = temps,
      dure = touche - part,
      /* sa main, si elle tenait l'objet */
      Rm = M3.mul(R, M3.t(p.R)),
      dm = v3.s(d, M3.v(Rm, p.c)),
      /* l'approche, puis le retour : 0 au loin, 1 sur l'objet. Elle part vite, et ralentit en arrivant. */
      q = cl((t - part) / dure, 0, 1) ** 0.82,
      vient = t < lache ? q * q * q * (10 - 15 * q + 6 * q * q) : 1 - pente(t, lache + 0.16, loin) ** 1.15,
      b = v3.n(v3.s(epaule, dm)),
      /* d'abord jusqu'à l'objet ; puis, droit dessus, par le chemin où elle ne touche rien */
      ecart = 1 - cl(vient / 0.66, 0, 1),
      dedans = cl((vient - 0.42) / 0.58, 0, 1) ** 1.5,
      dehors = v3.m(v3.a(v3.m(b, 21), [3, dessus ? 7 : -15, 4]), ecart ** 1.7),
      pos = v3.a(dm, v3.a(v3.m(M3.v(Rm, p.entre), dedans - 1), dehors)),
      /* au repos, la main est tombante ; elle prend sa place en arrivant */
      a = 1 - ease(cl(vient / 0.66, 0, 1)),
      /* elle s'ouvre en partant, et se referme déjà en arrivant : quand elle touche l'objet, c'est fait. L'index d'abord, les autres suivent, le pouce en dernier.
         Chaque doigt attend d'avoir la place de passer. */
      o = t < lache ? pente(t, part + 0.06 * dure, part + 0.56 * dure) : 1 - pente(t, lache + 0.4, loin),
      ferme = i => {
        const r = i * 0.016,
          veut = pente(t, touche - 0.42 * dure + r, touche + 0.03 + r) * (1 - pente(t, lache + r, lache + 0.24 + r)),
          u = dedans * 10,
          j = Math.min(9, Math.floor(u)),
          L = p.serrage[i];
        return Math.min(veut, lp(L[j], L[j + 1], u - j));
      };
    return {
      pose: mele(
        mele(DETENTE, p.ouvert, () => o),
        p,
        ferme,
      ),
      R: M3.mul(M3.mul(M3.rx(-0.35 * a), M3.rz(0.3 * a)), Rm),
      d: pos,
      /* elle avance la main, et son corps avec */
      epaule: v3.a(epaule, v3.m(dehors, 0.7)),
    };
  }
  /* un repère dont x suit le premier, et y le second, du mieux qu'il peut */
  const repere = (x, y) => {
    const X = v3.n(x),
      Z = v3.n(v3.x(X, y));
    return M3.col(X, v3.x(Z, X), Z);
  };
  return { os, peau, bras, geste, repere, autour: (u, a) => autour(u, a, [0, 0, 0]).R };
})();
