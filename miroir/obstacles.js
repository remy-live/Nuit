/* ═════════════ LE MIROIR, CE QUI BARRE LA ROUTE ═════════════
   Tout est dans l'espace : x de côté, y en hauteur, z en profondeur depuis le plan où elle marche (derrière elle : z > 0).
   Chaque chose a ses deux visages, celui des épaves et celui des navires. L'un est debout, l'autre dans l'eau, exactement dessous. */
import { borne, entre, gonfler, halo, hasard, lumiere, melange, poly, polys, trait } from '../film/dessin.js';
import { FANIONS, guirlande, surLaPoupe, valseurs } from './fete.js';
import { BOIS, TOILE } from './flotte.js';
import { BARQUE, PONT } from './plan.js';

const { sin, PI } = Math;
const SOMBRE = '#0f1f3a';
/* où se posent ses points. oeil : la hauteur d'où on regarde ; sous : la chose est dans l'eau, la tête en bas ; net : de combien l'eau l'assombrit */
export const Place = (oe, z0, u, sous, net = 1) => {
  const s = sous ? -1 : 1,
    P = ([x, y, z]) => [oe.X(u + x, z0 + z), oe.Y(s * y, z0 + z)],
    ton = c => (sous ? melange(c, SOMBRE, 0.24 * net) : c);
  return {
    ...{ P, sous, oeil: oe.y },
    S: z => oe.S(z0 + z),
    /* a : transparente ; sinon elle déborde d'un rien sur ses voisines, et il n'y a pas de jour entre elles */
    face: (c, L, a) => poly(ton(c), a ? L.flatMap(P) : gonfler(L.flatMap(P), 0.07), a),
    /* beaucoup de petites faces de la même couleur, d'un seul geste */
    faces: (c, LL) =>
      polys(
        ton(c),
        LL.map(L => L.flatMap(P)),
      ),
    /* une face d'un volume fermé : on ne la peint que si elle nous regarde. Ses points tournent comme les aiguilles d'une montre, vus de dehors */
    vue(L) {
      const p = L.slice(0, 3).map(P);
      return ((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0])) * s > 0;
    },
    /* un bois rond : son ombre, puis le jour sur son dos */
    barre(c, clair, a, b, ra, rb = ra) {
      const [A, B] = [P(a), P(b)],
        [wa, wb] = [ra * oe.S(z0 + a[2]) * 2, rb * oe.S(z0 + b[2]) * 2],
        [dx, dy] = [B[0] - A[0], B[1] - A[1]],
        d = Math.hypot(dx, dy) || 1,
        k = Math.sign(dx || 1) * 0.27 * s,
        [n, m] = [(dy / d) * k, (-dx / d) * k];
      trait(ton(c), ...A, wa, ...B, wb);
      trait(ton(clair), A[0] + n * wa, A[1] + m * wa, wa * 0.42, B[0] + n * wb, B[1] + m * wb, wb * 0.42);
    },
    fil: (c, a, b, r) => trait(ton(c), ...P(a), r * oe.S(z0 + a[2]) * 2, ...P(b), r * oe.S(z0 + b[2]) * 2),
    feu(c, a, r, k, n = 6) {
      const [X, Y] = P(a);
      lumiere(() => halo(c, X, Y, r * oe.S(z0 + a[2]), k, n));
    },
  };
};
/* la même chose, autrement. ou : où vont ses points ; ton : ce que deviennent ses couleurs */
export const autrement = (v, { ou = p => p, ton = c => c }) => ({
  ...v,
  P: p => v.P(ou(p)),
  face: (c, L, a) => v.face(ton(c), L.map(ou), a),
  faces: (c, LL) =>
    v.faces(
      ton(c),
      LL.map(L => L.map(ou)),
    ),
  vue: L => v.vue(L.map(ou)),
  barre: (c, clair, a, b, ...r) => v.barre(ton(c), ton(clair), ou(a), ou(b), ...r),
  fil: (c, a, b, r) => v.fil(ton(c), ou(a), ou(b), r),
  feu: (c, a, ...r) => v.feu(c, ou(a), ...r),
});
const milieu = (a, b, k) => a.map((v, i) => entre(v, b[i], k));

/* ── un grand mât tombé ── il est encore tenu par son pied, sur le navire de derrière, et sa vergue, plantée dans l'eau, le porte. La voile pend de la vergue jusqu'à l'eau : un mur */
const LAIZES = ['#57486f', '#67577f', '#75658d', '#6a5a83', '#7b6b93', '#61527a', '#54466c'];
export function mat(v, { cle, pied }) {
  const plante = [2.25, -0.1, -0.5],
    bout = [-2.1, 6.9, 0.5],
    porte = milieu(plante, bout, 0.5), // là où la vergue porte le mât
    tete = porte.map((c, i) => c + (c - pied[i]) * 0.2),
    /* la voile, le long de la vergue (k), du haut en bas (j) ; elle est déchirée, et le vent l'a tordue avant de la laisser */
    V = (k, j) => {
      const [x, y, z] = milieu(bout, plante, 0.03 + 0.95 * k),
        bas = 0.1 + 0.55 * hasard(cle * 7, Math.round(k * 7)) * sin(PI * k);
      return [x + 0.12 * sin(j * 3 + k * 9), entre(y, bas, j), z - 0.35 * sin(j * PI) - 0.25 * j];
    };
  /* son ombre ; de l'autre côté, il n'y en a pas */
  if (!v.sous)
    v.face(
      '#050b1c',
      [
        [-2.4, 0, -1.3],
        [2.7, 0, -1.3],
        [2.9, 0, 1.6],
        [-2.2, 0, 1.6],
      ],
      0.4,
    );
  v.barre('#3f2d4e', '#7a5560', pied, porte, 0.34, 0.27);
  for (const k of [0.45, 0.62, 0.79, 0.93]) {
    const c = milieu(pied, porte, k);
    v.fil('#2b1f38', [c[0], c[1] - 0.34, c[2]], [c[0], c[1] + 0.34, c[2]], 0.07);
  }
  LAIZES.forEach((c, i) => {
    const [a, b] = [i / 7, (i + 1) / 7],
      bord = k => [0, 0.3, 0.65, 1].map(j => V(k, j));
    v.face(c, [...bord(a), ...bord(b).reverse()]);
  });
  /* ses trous, et un pan qui flotte */
  for (const [k, j, l, h] of [
    [0.2, 0.34, 0.07, 0.1],
    [0.46, 0.62, 0.05, 0.12],
    [0.3, 0.74, 0.045, 0.07],
  ])
    v.face('#1a1630', [V(k - l, j), V(k + l * 0.4, j - h * 0.6), V(k + l, j + h * 0.3), V(k, j + h)]);
  v.barre('#3f2d4e', '#8a6058', porte, tete, 0.27, 0.24);
  v.barre('#4d3350', '#96695c', bout, plante, 0.1, 0.17);
  /* ce qui reste du gréement */
  for (const [a, b] of [
    [bout, milieu(pied, porte, 0.3)],
    [bout, tete],
    [milieu(bout, plante, 0.72), milieu(pied, porte, 0.72)],
  ])
    v.fil('#231a30', a, b, 0.02);
}

/* ── un navire en travers, vu de la poupe ── sa demi-largeur, de l'eau au couronnement */
const GALBE = [
  [-0.5, 1.8],
  [0, 2.35],
  [0.9, 2.95],
  [2, 3.25],
  [3.3, 3.2],
  [4.6, 2.95],
  [5.9, 2.65],
  [7.1, 2.45],
];
const large = y => {
  const i = borne(
      GALBE.findIndex(q => q[0] >= y),
      1,
      GALBE.length - 1,
    ),
    [[y0, a], [y1, b]] = [GALBE[i - 1], GALBE[i]];
  return entre(a, b, borne((y - y0) / (y1 - y0), 0, 1));
};
const FENETRES = ['#ffc877', '#ffd894', '#ffdf9c']; // ce qui brille : des vitres, des fanaux
const AR = -1.4, // le tableau de poupe, devant le chemin
  LONG = 22; // et le navire derrière lui
/* plus loin vers l'avant, il est plus étroit */
const affine = z => 1 - 0.75 * borne((z - 9) / (LONG - 9), 0, 1) ** 2;

/* un navire qu'elle grimpe : son tableau n'est pas devant elle, mais juste contre elle. On la voit donc jusqu'au bout */
export const contreElle = v => autrement(v, { ou: ([x, y, z]) => [x, y, z - AR - 0.25] });

/* de l'autre côté, il est neuf : toutes ses voiles sont dehors, et ses fenêtres sont allumées. avant : son tableau, devant elle ; sinon, tout le navire derrière. mort : ni voiles ni guirlandes, et personne ; ses mâts sont cassés (arriere) */
function corps(v, air, mort) {
  const [, t1, t2, t3, t4, t5] = BOIS.navire,
    or = '#e2b184';
  /* son pont, et ceux qui y dansent : on ne les voit que de haut */
  if (!v.sous && v.oeil > PONT - 0.6) {
    const Z = [AR, 3, 9, 12, 15, 18, LONG],
      bord = (c, k = 1) => Z.map(z => [c * k * large(PONT) * affine(z), PONT - 0.06 * Math.max(0, z), z]);
    v.face('#a8795f', [...bord(-1), ...bord(1).reverse()]);
    for (const k of [-0.6, -0.2, 0.2, 0.6]) v.fil('#946552', bord(k)[0], bord(k)[2], 0.02);
    if (!mort) for (const [c, LL] of surLaPoupe(air, PONT)) v.faces(c, LL);
  }
  /* ses mâts et ses voiles, du plus loin au plus près */
  for (const [z, bas, H, l] of [
    [14, 7.6, 17.4, 5],
    [5, 8.6, 14.2, 3.9],
  ]) {
    v.barre('#4a3450', '#7a5560', [0, 6, z + 0.5], [mort ? 0.5 : 0, mort ? entre(bas, H, 0.4) : H + 1, z + 0.5], 0.2, 0.14);
    if (mort) continue;
    const n = TOILE.length,
      S = (i, j) => {
        const a = (i / n) * 2 - 1;
        return [a * l * entre(1, 0.78, j), entre(bas, H, j) + 0.5 * (1 - a * a) * (1 - j), z + 1.4 * (1 - a * a) * sin(PI * j)];
      };
    for (const [j0, j1] of [
      [0, 0.56],
      [0.6, 1],
    ])
      TOILE.forEach((c, i) => {
        const bord = k => [0, 0.5, 1].map(j => S(i + k, entre(j0, j1, j)));
        v.face(c, [...bord(0), ...bord(1).reverse()]);
      });
    for (const j of [0.58, 1]) v.barre('#4a3450', '#8a6058', S(0, j), S(n, j), 0.09);
  }
  /* ses guirlandes, de la tête du mât à ses deux bords */
  for (const c of mort ? [] : [-1, 1])
    guirlande(
      [
        [0, 15.1, 5.4],
        [c * 2.5, 7.6, AR],
      ],
      air,
      0.9,
      0.06,
    ).forEach((L, i) => v.faces(FANIONS[i], L));
  /* ses deux flancs, avec leurs lisses et leurs sabords allumés ; on ne peint que ce qui nous regarde */
  const rangs = [0, 0.9, 2, 3.3, 4.6, 5.9];
  for (const c of [-1, 1]) {
    const bande = (ton, y, h, z0, z1, x = 1) => {
      const p = (y, z) => [c * large(y) * affine(z) * x, y - 0.06 * Math.max(0, z) * borne((y - 3.4) / 2, 0, 1), z],
        L = [p(y, z0), p(h, z0), p(h, z1), p(y, z1)];
      if (c < 0) L.reverse();
      if (v.vue(L)) v.face(ton, L);
    };
    for (const [z0, z1] of [
      [16, LONG],
      [9, 16],
      [AR, 9],
    ]) {
      rangs.forEach((y, i) => bande([t5, t5, t4, t4, t3, t3][i], y, rangs[i + 1] ?? 7.1, z0, z1));
      bande(or, 3.12, 3.34, z0, z1, 1.01);
      bande(t2, 5.1, 5.3, z0, z1, 1.01);
    }
    for (let k = 0; k < 7; k++) bande('#ffcf86', 3.9, 4.52, 0.6 + k * 2.1, 1.35 + k * 2.1, 1.02);
  }
  /* dans l'eau, on le voit par-dessous : son fond */
  if (v.sous) {
    const Z = [AR, 3, 9, 12, 15, 18, LONG],
      bord = (c, k) => Z.map(z => [c * k * large(0) * affine(z), 0, z]);
    v.face(t5, [...bord(-1, 1), ...bord(1, 1).reverse()]);
    v.face(melange(t5, '#2a1c38', 0.4), [...bord(-1, 0.62), ...bord(1, 0.62).reverse()]);
    v.face(t5, [...bord(-1, 0.07), ...bord(1, 0.07).reverse()]);
  }
}
/* air : le temps de la fête, à bord (fete.js) */
export function poupe(v, { t, cle, avant, air = 0 }) {
  const [t0, t1, t2, t3, t4, t5] = BOIS.navire,
    or = '#e2b184';
  if (!avant) return corps(v, air);
  /* le tableau : des bordages jusqu'à la galerie */
  [
    [0, 0.8, t4],
    [0.8, 1.6, t3],
    [1.6, 2.4, t4],
    [2.4, 3.15, t3],
  ].forEach(([a, b, ton]) => {
    const m = (a + b) / 2;
    v.face(ton, [
      [-large(a), a, AR],
      [-large(m), m, AR],
      [-large(b), b, AR],
      [large(b), b, AR],
      [large(m), m, AR],
      [large(a), a, AR],
    ]);
  });
  for (const y of [0.8, 1.6, 2.4]) v.fil(t5, [-large(y), y, AR], [large(y), y, AR], 0.018);
  /* l'étambot et le gouvernail */
  v.face(t5, [
    [-0.34, 0, AR - 0.25],
    [-0.3, 3.1, AR - 0.25],
    [0.3, 3.1, AR - 0.25],
    [0.34, 0, AR - 0.25],
  ]);
  v.face(t2, [
    [-0.2, 0, AR - 0.3],
    [-0.16, 2.9, AR - 0.3],
    [0, 2.9, AR - 0.3],
    [0, 0, AR - 0.3],
  ]);
  /* la galerie et ses fenêtres */
  const bande = (ton, a, b, z = AR, k = 1) =>
    v.face(ton, [
      [-large(a) * k, a, z],
      [-large(b) * k, b, z],
      [large(b) * k, b, z],
      [large(a) * k, a, z],
    ]);
  bande(t2, 3.15, 5.25);
  bande(or, 3.1, 3.38, AR - 0.18, 1.05);
  bande(t4, 2.96, 3.1, AR - 0.18, 1.03);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.1,
      F = (k, a, b) => [
        [x - 0.4 * k, a, AR - 0.02],
        [x - 0.37 * k, b, AR - 0.02],
        [x + 0.37 * k, b, AR - 0.02],
        [x + 0.4 * k, a, AR - 0.02],
      ];
    v.face(t4, F(1.18, 3.5, 5.02));
    v.face(FENETRES[i % 2 ? 0 : 1], F(1, 3.6, 4.92));
    v.faces(
      '#96523f',
      valseurs(air, x, 0.385, 3.61, 4.91).map(L => L.map(([u, y]) => [u, y, AR - 0.025])),
    );
    v.fil(t3, [x, 3.6, AR - 0.03], [x, 4.92, AR - 0.03], 0.03);
    for (const y of [4.02, 4.47]) v.fil(t3, [x - 0.39, y, AR - 0.03], [x + 0.39, y, AR - 0.03], 0.025);
  }
  bande(or, 5.2, 5.42, AR - 0.14, 1.05);
  /* le couronnement */
  v.face(t1, [
    [-large(5.4), 5.4, AR],
    [-large(6.6), 6.5, AR],
    [-1.5, 7.1, AR],
    [0, 7.5, AR],
    [1.5, 7.1, AR],
    [large(6.6), 6.5, AR],
    [large(5.4), 5.4, AR],
  ]);
  v.face(t3, [
    [-1.5, 5.62, AR],
    [-1.2, 6.5, AR],
    [0, 6.95, AR],
    [1.2, 6.5, AR],
    [1.5, 5.62, AR],
  ]);
  /* une lune sculptée */
  const lune = (r, d, ton) =>
    v.face(
      ton,
      Array.from({ length: 12 }, (_, i) => [d + r * sin((i * PI) / 6), 6.17 + r * sin((i * PI) / 6 + PI / 2), AR - 0.03]),
    );
  lune(0.42, 0, or);
  lune(0.36, 0.17, t3);
  for (const [a, b] of [
    [-large(6.6), 6.5],
    [0, 7.5],
  ])
    for (const s of a ? [-1, 1] : [1]) {
      const X = a * s;
      v.barre(t4, t2, [X, b - 0.1, AR], [X, b + 0.5, AR], 0.05);
      v.face('#ffdf9c', [
        [X - 0.2, b + 0.5, AR],
        [X - 0.26, b + 1.06, AR],
        [X + 0.26, b + 1.06, AR],
        [X + 0.2, b + 0.5, AR],
      ]);
      v.face(t4, [
        [X - 0.3, b + 1.06, AR],
        [X, b + 1.36, AR],
        [X + 0.3, b + 1.06, AR],
      ]);
      v.feu('#ffb060', [X, b + 0.8, AR], 2.1, 0.5);
    }
  v.feu('#ffb060', [0, 4.3, AR], 5.2 + 0.1 * sin(t * 1.3 + cle), 0.42, 7);
}

/* le même, ici, quand il barre la route : entier, mais éteint ; ou rompu à telle hauteur, et l'on marche sur ce qui en reste */
const eteindre = v => ({
  ...autrement(v, { ton: c => ([...FENETRES, '#ffcf86'].includes(c) ? '#171329' : melange(c, '#352a4c', 0.58)) }),
  faces: () => {},
  feu: () => {},
});
const ROMPU = [-3.2, -1.9, -1.6, -0.7, 0.3, 0.8, 1.7, 2.5, 3.1],
  DENTS = [0.02, 0, -0.26, 0.07, -0.05, -0.4, 0.1, -0.1, 0.06];
export function arriere(v, { cle, avant, rompu }) {
  if (!rompu) return avant ? poupe(eteindre(v), { t: 0, cle, avant }) : corps(eteindre(v), 0, 1);
  if (!avant) return carcasse(v, { cle, avant: 0 });
  const [, t1, t2, t3, t4, t5] = BOIS.epave,
    Y = [0, 0.8, 1.6, 2.4, 3.2];
  v.face('#7d6070', [
    [-3.25, rompu, AR],
    [-3.25, rompu, 1.8],
    [3.1, rompu, 1.8],
    [3.1, rompu, AR],
  ]);
  for (let i = 1; i < Y.length; i++)
    v.face(i % 2 ? t4 : t3, [
      [-large(Y[i - 1]), Y[i - 1], AR],
      [-large(Y[i]), Y[i], AR],
      [large(Y[i]), Y[i], AR],
      [large(Y[i - 1]), Y[i - 1], AR],
    ]);
  v.face(t2, [[-3.2, 3.2, AR], ...ROMPU.map((x, i) => [x, rompu + DENTS[i], AR]), [3.2, 3.2, AR]]);
  ROMPU.slice(1).forEach((x, i) => v.fil(t1, [ROMPU[i], rompu + DENTS[i], AR], [x, rompu + DENTS[i + 1], AR], 0.03));
  for (const y of Y.slice(1)) v.fil(t5, [-large(y), y, AR], [large(y), y, AR], 0.018);
  for (const trou of [
    [
      [-1.9, 1.1],
      [-2.1, 2],
      [-1.2, 2.5],
      [-0.7, 1.9],
      [-1, 1],
    ],
    [
      [1.1, 0.5],
      [0.9, 1.3],
      [1.6, 1.6],
      [2.1, 0.9],
    ],
  ])
    v.face(
      '#1a1630',
      trou.map(([x, y]) => [x, y, AR - 0.02]),
    );
}

/* ici, il n'en reste que les membrures. Elle passe entre la première et la deuxième. avant : ce qui est devant elle ; sinon, tout le reste */
const COUPLES = [AR, 1.5, 4.3, 7.2, 10.2, 13.4, 16.8];
export function carcasse(v, { cle, avant }) {
  const [, t1, t2, t3, t4, t5] = BOIS.epave;
  /* un couple : deux grandes côtes qui sortent de l'eau ; chacune est cassée à sa hauteur */
  const couple = (i, z) => {
    for (const s of [-1, 1]) {
      const haut = i ? 3.4 + 3.4 * hasard(cle * 5 + i, s + 3) : s < 0 ? 4.4 : 6.6,
        n = 9,
        k = affine(z),
        Y = Array.from({ length: n + 1 }, (_, j) => entre(-0.3, haut, j / n)),
        dehors = Y.map(y => [s * large(y) * k, y, z]),
        dedans = Y.map((y, j) => [s * (large(y) * k - entre(0.42, 0.24, j / n)), y - (j === n ? 0.28 : 0), z]),
        chant = Y.map((y, j) => [s * (large(y) * k - entre(0.42, 0.24, j / n)), y - (j === n ? 0.28 : 0), z + 0.34]);
      v.face(t5, [...dedans, ...chant.slice().reverse()]);
      v.face(s > 0 ? t4 : t3, [...dehors, ...dedans.slice().reverse()]);
      v.face(s > 0 ? t3 : t1, [
        ...dehors,
        ...dehors
          .map(([x, y, w]) => [x - s * 0.1, y, w])
          .slice()
          .reverse(),
      ]);
    }
  };
  /* ce qui reste de la galerie, en l'air, pendu au premier couple */
  const galerie = () => {
    const B = (ton, L) =>
      v.face(
        ton,
        L.map(([x, y]) => [x, y, AR - 0.02]),
      );
    /* le couronnement : il n'en tient qu'un morceau, de travers */
    B(t2, [
      [0.35, 5.2],
      [0.62, 5.72],
      [0.5, 6.02],
      [1.02, 5.9],
      [1.3, 6.75],
      [1.62, 6.5],
      [1.94, 6.86],
      [2.5, 6.58],
      [2.72, 5.2],
    ]);
    B(t3, [
      [0.62, 5.5],
      [0.62, 5.6],
      [2.66, 5.62],
      [2.68, 5.52],
    ]);
    B(t3, [
      [1.18, 6.06],
      [1.2, 6.15],
      [2.58, 6.17],
      [2.59, 6.07],
    ]);
    B(t3, [
      [-0.75, 3.3],
      [-0.42, 3.72],
      [-0.62, 4.1],
      [-0.36, 4.55],
      [-0.52, 5.2],
      [2.9, 5.2],
      [3.02, 3.3],
    ]);
    B(t1, [
      [-1.25, 3.1],
      [-1.02, 3.36],
      [3.2, 3.36],
      [3.25, 3.1],
    ]);
    B(t1, [
      [-0.4, 5.12],
      [-0.12, 5.36],
      [2.9, 5.34],
      [2.96, 5.12],
    ]);
    for (const i of [0, 1, 2]) {
      const x = i * 1.1;
      v.face('#1c1430', [
        [x - 0.36, 3.62, AR - 0.03],
        [x - 0.33, 4.9, AR - 0.03],
        [x + 0.33, 4.9, AR - 0.03],
        [x + 0.36, 3.62, AR - 0.03],
      ]);
      if (i !== 1) v.fil(t4, [x, 3.62, AR - 0.04], [x - 0.02, 4.9, AR - 0.04], 0.03);
      v.fil(t4, [x - 0.35, 4.3, AR - 0.04], [x + (i ? 0.35 : 0.05), 4.3, AR - 0.04], 0.025);
    }
    v.face(t2, [
      [-1.6, 2.3, AR - 0.03],
      [-0.5, 3.35, AR - 0.03],
      [-0.3, 3.2, AR - 0.03],
      [-1.45, 2.1, AR - 0.03],
    ]);
  };
  if (avant) {
    couple(0, COUPLES[0]);
    galerie();
    return;
  }
  /* des bordages tiennent encore, d'un couple à l'autre, surtout vers l'avant */
  for (let i = COUPLES.length - 1; i > 0; i--) {
    const [z0, z1] = [COUPLES[i], COUPLES[i + 1] ?? LONG];
    for (const s of i > 1 ? [-1, 1] : [])
      for (let j = 0; j < 7; j++) {
        const y = 0.1 + j * 0.62;
        if (hasard(i * 9 + j, s + cle) > 0.28 + 0.11 * i) continue;
        const p = (y, z) => [s * large(y) * affine(z) * 1.01, y, z];
        v.face(melange(t4, t3, hasard(i, j)), [p(y, z0), p(y + 0.5, z0), p(y + 0.5, z1), p(y, z1)]);
      }
    couple(i, z0);
    /* un barrot, d'un bord à l'autre ; ou ce qu'il en reste */
    const k = affine(z0),
      b = hasard(cle + i, 4) > 0.45 ? 1 : -0.1;
    if (i % 2 === 0) v.barre(t5, t3, [-large(3.9) * k, 3.9, z0], [large(3.9) * k * b, b < 0 ? 3.1 : 3.9, z0], 0.13);
  }
}

/* ── la caisse ── un cadre, des planches, une écharpe, sur toutes ses faces. haut : à quelle hauteur est son milieu ; a : de combien elle penche ; usee : du côté des épaves, le bois a vieilli */
export function caisse(v, { haut, c, a = 0, usee }) {
  const d = c / 2,
    tons = usee
      ? ['#a17c72', '#8f6b66', '#7e5b5b', '#664a52', '#4f3a48']
      : ['#d09a70', '#bd865f', '#a87353', '#8d5d4a', '#6f4742'],
    [ca, sa] = [Math.cos(a), sin(a)],
    /* un point de la caisse, de -1 à 1 sur chaque axe */
    p = (x, y, z) => [(x * ca - y * sa) * d, haut + (x * sa + y * ca) * d, z * d],
    /* une face : (i, j) de -1 à 1, de gauche à droite et de bas en haut quand on la regarde ; ombre : ses tons sont plus sombres de tant */
    cote = (Q, ombre, echarpe) => {
      const F = (ton, L) =>
        v.face(
          melange(tons[ton], '#2a1c38', ombre),
          L.map(([i, j]) => Q(i, j)),
        );
      if (!v.vue([Q(-1, -1), Q(-1, 1), Q(1, 1), Q(1, -1)])) return;
      for (let k = 0; k < 4; k++) {
        const [y0, y1] = [-1 + k / 2, -0.5 + k / 2];
        F(1 + (k % 2), [
          [-1, y0],
          [-1, y1],
          [1, y1],
          [1, y0],
        ]);
      }
      if (echarpe)
        F(3, [
          [-0.72, -0.72],
          [0.44, 0.72],
          [0.72, 0.72],
          [-0.44, -0.72],
        ]);
      for (const e of [-1, 1]) {
        F(0, [
          [e, -1],
          [e, 1],
          [e * 0.72, 1],
          [e * 0.72, -1],
        ]);
        F(1, [
          [-0.72, e],
          [0.72, e],
          [0.72, e * 0.72],
          [-0.72, e * 0.72],
        ]);
      }
    };
  cote((i, j) => p(-1, j, -i), 0.34, 1);
  cote((i, j) => p(1, j, i), 0.34, 1);
  cote((i, j) => p(i, 1, j), -0.06);
  cote((i, j) => p(i, -1, -j), 0.5);
  cote((i, j) => p(i, j, -1), 0, 1);
}

/* ── une barque tirée au sec ── de l'autre côté, elle attend, ses avirons dedans. Ici, il n'en reste que quelques couples et une planche, de part et d'autre du chemin. avant : ce qui est devant elle */
export function barque(v, { avant, neuve }) {
  const [t0, t1, t2, t3] = neuve ? ['#e4d3bb', '#3f7d86', '#2f6470', '#234c58'] : ['#8a7472', '#5d5468', '#4d4659', '#3d384b'],
    N = 10,
    /* sa forme, vue de dessus et de côté : u de -1 (la poupe) à 1 */
    plat = u => 0.82 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) * (u < 0 ? 1 : 1 - 0.25 * u),
    { demi, pont, plancher, banc, livet, fond } = BARQUE,
    P = (u, k, c) => [u * demi * entre(0.8, 1, k), entre(fond(u), livet(u), k), c * plat(u) * entre(0.45, 1, k ** 0.6)],
    U = Array.from({ length: N + 1 }, (_, i) => (i / N) * 2 - 1),
    virure = (ton, a, b, c) => v.face(ton, [...U.map(u => P(u, a, c)), ...U.map(u => P(u, b, c)).reverse()]);
  const c = avant ? -1 : 1;
  if (!neuve) {
    for (const [u, h] of avant
      ? [
          [-0.5, 0.34],
          [0.34, 0.5],
        ]
      : [
          [-0.66, 0.62],
          [-0.2, 0.85],
          [0.22, 0.5],
          [0.62, 0.8],
        ])
      v.barre(t3, t1, P(u, 0, c), P(u, h, c), 0.06, 0.04);
    v.face(
      t2,
      avant
        ? [
            [-1.1, 0.02, -1.05],
            [0.5, 0.02, -0.9],
            [0.5, 0.14, -0.9],
            [-1.1, 0.16, -1.05],
          ]
        : [P(-0.9, 0, 1), P(0.4, 0.05, 1), P(0.4, 0.3, 1), P(-0.9, 0.26, 1)],
    );
    return;
  }
  if (!avant) {
    /* dedans : le bord d'en face, le plancher, les avirons couchés le long du bord, et à chaque bout le petit pont */
    virure(t3, 0, 0.9, c);
    /* la demi-largeur de la coque, en dedans, à cet endroit et à cette hauteur */
    const dedans = (x, y) => {
        let [u, k] = [x / demi, 1];
        for (let i = 0; i < 4; i++) {
          k = borne((y - fond(u)) / (livet(u) - fond(u)), 0, 1);
          u = borne(x / (demi * entre(0.8, 1, k)), -1, 1);
        }
        return 0.95 * plat(u) * entre(0.45, 1, k ** 0.6);
      },
      bouts = [-1, -0.5, 0, 0.5, 1].map(q => q * demi * pont),
      lames = [-1, -0.5, 0, 0.5, 1];
    for (const [i, q] of lames.slice(1).entries())
      v.face(i % 2 ? '#8d6c58' : '#9b7860', [
        ...bouts.map(x => [x, plancher, q * dedans(x, plancher)]),
        ...bouts.map(x => [x, plancher, lames[i] * dedans(x, plancher)]).reverse(),
      ]);
    virure(t0, 0.9, 1.02, c);
    for (const z of [0.5, 0.64]) v.barre('#8f6b4e', '#d0a67e', [-1.5, 1.02, z - 0.1], [1.4, 1.06, z], 0.032);
    for (const s of [-1, 1]) {
      const bord = [pont, 0.76, 0.86, 0.94, 1].map(u => s * u),
        x = s * demi * pont,
        cote = [1, 0.5, 0].map(k => entre(plancher, livet(s * pont), k));
      v.face('#7a5b4c', [...cote.map(y => [x, y, dedans(x, y)]), ...cote.map(y => [x, y, -dedans(x, y)]).reverse()]);
      /* le banc : son devant, puis son dessus */
      const a = x - s * banc[1],
        pan = (c, L) =>
          v.face(c, [...L.map(([x, y]) => [x, y, dedans(x, y)]), ...L.map(([x, y]) => [x, y, -dedans(x, y)]).reverse()]);
      pan('#6e5146', [
        [a, plancher],
        [a, banc[0]],
      ]);
      pan('#a17c60', [
        [a, banc[0]],
        [x, banc[0]],
      ]);
      v.face('#b08a68', [
        ...bord.map(u => [u * demi, livet(u), plat(u)]),
        ...bord.map(u => [u * demi, livet(u), -plat(u)]).reverse(),
      ]);
    }
    return;
  }
  virure(t3, 0, 0.24, c);
  virure(t2, 0.22, 0.48, c);
  virure(t1, 0.46, 0.72, c);
  virure(t2, 0.7, 0.9, c);
  virure(t0, 0.88, 1.03, c);
}

/* ── du sable sec ── [de, a] : d'où à où, là où elle marche ; mare : la place de l'eau qui y est restée. avant : seulement ce qui est devant elle, et qui cache ce que l'eau montrerait */
const SABLES = ['#41375c', '#54486f', '#62557f'],
  MOUILLE = '#463b5f';
export function sable(v, { lieu: [de, a], mare: [m0, m1], avant }) {
  const loin = avant ? [] : [9, 6.6, 4.4, 2.4, 0.8],
    Z = [...loin, 0, -1.4, -2.8, -4.2, -5.6, -7],
    /* son bord, à telle profondeur ; il se resserre en pointe vers le large */
    bord = (s, z, e) => {
      const k = z > 0 ? Math.sqrt(Math.max(0, 1 - (z / 9) ** 2)) : 1 + 0.05 * -z,
        m = (de + a) / 2;
      return [m + s * ((a - de) / 2 - e) * k + 0.5 * sin(z * 1.1 + s * 2) * (z > 7 ? 0 : 1), 0, z];
    },
    /* la mare : longue, vers nous, assez pour qu'une caisse s'y voie entière. e : de combien on s'écarte de son bord */
    [fond, pres] = [1.1, -4.3],
    rive = (s, e) => {
      const L = [];
      for (let i = 0; i <= 12; i++) {
        const t = (i / 12) * PI,
          z = entre(fond + e * 1.6, pres - e * 1.6, (1 - Math.cos(t)) / 2);
        L.push([(m0 + m1) / 2 + s * ((m1 - m0) / 2 + e) * sin(t) ** 0.42 + 0.12 * sin(z * 2.3 + s) * sin(t), 0, z]);
      }
      return L;
    },
    /* ce qui en est devant elle commence juste à ses pieds */
    coupe = L =>
      avant
        ? [[entre(L[L.findIndex(p => p[2] < 0) - 1][0], L.find(p => p[2] < 0)[0], 0.5), 0, 0], ...L.filter(p => p[2] < 0)]
        : L;
  SABLES.forEach((c, i) => {
    const e = [0, 0.35, 1.3][i],
      [g, d] = [Z.map(z => bord(-1, z, e)), Z.map(z => bord(1, z, e)).reverse()];
    /* le contour, en faisant le tour de la mare */
    const [mg, md] = [coupe(rive(-1, 0)), coupe(rive(1, 0))];
    v.face(c, avant ? [...g, ...d, ...md, ...mg.reverse()] : [...g, ...d, d.at(-1), ...md, ...mg.reverse(), g[0]], 1);
  });
  /* le sable est mouillé tout autour */
  const [g0, g1, d0, d1] = [coupe(rive(-1, 0)), coupe(rive(-1, 0.28)), coupe(rive(1, 0)), coupe(rive(1, 0.28))];
  v.face(MOUILLE, [...g0, ...g1.reverse()], 1);
  v.face(MOUILLE, [...d0, ...d1.reverse()], 1);
  /* les rides que la mer y a laissées */
  for (let i = 0; i < 34; i++) {
    const z = entre(6.5, -5, hasard(i, 41) ** 0.8);
    if (avant && z > -0.2) continue;
    const [g, d] = [bord(-1, z, 1.7)[0], bord(1, z, 1.7)[0]],
      l = 0.5 + 1.1 * hasard(i, 43),
      x = entre(g + l, d - l, hasard(i, 42)),
      e = 0.05 + 0.05 * hasard(i, 44);
    if (x + l > m0 - 0.6 && x - l < m1 + 0.6 && z < fond + 0.6 && z > pres - 0.6) continue;
    v.face(
      i % 3 ? '#7a6c96' : '#4b3f66',
      [
        [x - l, 0, z + 0.1],
        [x - 0.1 * l, 0, z + e * 2],
        [x + l, 0, z - 0.1],
        [x + 0.1 * l, 0, z - e * 2],
      ],
      1,
    );
  }
}
