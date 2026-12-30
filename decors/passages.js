/* ═════════════ D'UNE RUE À L'AUTRE ═════════════
   Un passage mène d'une rue à celle qui est derrière : une porte de pierre sous une maison qui enjambe la ruelle ; puis les marches, à ciel ouvert, entre deux murs dont les pierres filent vers le fond ; en haut, une seconde arche, plus fine, qui encadre l'autre rue.
   Là où les deux sols sont à la même hauteur, il n'y a pas de marches : on passe de plain-pied, par une galerie. */
import { hasard, melange } from '../film/dessin.js';
import { barre, boite, fenetre, pendre, sombre } from './toile.js';

/* des deux côtés d'une rue, la même chose : une arête, le sol où l'on marche, des façades */
export const LARGE = [0.6, 1.3], // de l'arête à ses pieds, de ses pieds aux façades
  PIED = 2.7, // de ses pieds à la première marche
  MARCHES = 13,
  GIRON = 0.4;
/* d'une rue à la suivante, il y a cette distance */
export const RUE_A_RUE = PIED + (MARCHES - 1) * GIRON + LARGE[0];
const PAVE = '#a08a9a',
  QUAI = '#7d6a80',
  VOUTE = 2.3, // de quoi elle s'enfonce
  PIERRE = '#8d7a94';

/* un sol qu'on voit en coupe : le mur qui descend, quelques longues pierres, la bande où l'on marche, et son nez qui prend la lune. bord : l'arête ; L : ses morceaux ; haut(u) */
export function terrasse(d, L, haut, fond, cle, plein = () => true) {
  for (const M of L) {
    const face = M.flatMap(u => [u, haut(u)]),
      derriere = M.toReversed().flatMap(u => d.a(fond, u, haut(u)));
    d.p(QUAI, [...face, M.at(-1), -14, M[0], -14]);
    /* d'en dessous, on n'en voit pas le dessus */
    if (derriere.at(-1) > haut(M[0])) d.p(PAVE, [...face, ...derriere]);
    d.p('#c4b0b8', [...face, ...M.toReversed().flatMap(u => [u, haut(u) - 0.09])]);
  }
  for (let i = 0; i < 60; i++) {
    const x = -13 + 72 * hasard(i, cle),
      l = 0.8 + 1.4 * hasard(i, cle + 2),
      y = haut(x) - 0.9 - 0.62 * Math.floor(1 + 7 * hasard(i, cle + 1));
    if (plein(x, x + l) && d.voit(x, x + l)) d.p('#93809c', boite(x, y, x + l, y + 0.5), 0.45);
  }
}
/* les marches, de la plus haute à la plus proche : chacune a sa place, dessus et devant. Sur les côtés, le mur qui les porte. */
function lesMarches(d, { a, b, bas, haut, RUE, z0, TERRASSE }) {
  if (!d.voit(a - 6, b + 6)) return;
  const n = MARCHES,
    giron = GIRON,
    h = (haut - bas) / n,
    /* un rectangle, d'une ruelle à l'autre bord, entre deux arêtes */
    pan = (z, y, w, v) => [...d.a(z, a, y), ...d.a(z, b, y), ...d.a(w, b, v), ...d.a(w, a, v)];
  for (const u of [a, b])
    d.p('#54465f', [...d.a(z0, u, bas - 0.4), ...d.a(z0, u, bas + h), ...d.a(TERRASSE, u, haut), ...d.a(TERRASSE, u, bas - 0.4)]);
  for (let i = n - 1; i >= 0; i--) {
    const z = z0 + i * giron,
      y = bas + (i + 1) * h;
    /* le dessus, si on le voit d'ici, puis le devant */
    d.p('#b39cab', pan(z + giron, y, z, y));
    d.p(i % 2 ? '#86718c' : '#8d7893', pan(z, y - (i ? h : h + 0.4), z, y));
  }
  /* et le palier du bas, jusqu'au quai */
  d.p(PAVE, pan(RUE - 0.2, bas, z0, bas));
}
const NAISSANCE = 2.88; // où l'arc commence, au-dessus du sol
/* l'ouverture d'une arche, d'un pied à l'autre : deux montants, un arc. e : de combien elle est en retrait des murs ; bas, naissance : où commencent les montants, puis l'arc */
const ouverture = (a, b, e, bas, naissance, n = 12) => {
  const c = (a + b) / 2,
    r = (b - a) / 2 - e;
  return [
    [c - r, bas],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const w = Math.PI * (1 - i / n);
      return [c + r * Math.cos(w), naissance + r * 0.94 * Math.sin(w)];
    }),
    [c + r, bas],
  ];
};
/* ce qu'on voit sous une arche, d'une distance à l'autre */
const dessous = (d, P, z, w) => [...P.flatMap(q => d.a(z, ...q)), ...P.toReversed().flatMap(q => d.a(w, ...q))];
/* une ligne sur un mur qui s'éloigne */
const fil = (d, en, z, v, w, u, l) => [
  ...d.a(z, en(v), v),
  ...d.a(w, en(u), u),
  ...d.a(w, en(u), u + l),
  ...d.a(z, en(v), v + l),
];

/* les deux murs d'une ruelle, celui de gauche, celui de droite. murs : les deux maisons ; en : où est ce mur à la hauteur v */
const lesMurs = murs => murs.map((q, i) => ({ ...q, en: v => (i ? q.x0 : q.x1) + ((q.penche || 0) * (v - (q.y || 0))) / q.h }));
function laRuelle(d, { a, b, bas, haut: sommet, murs, mer, RUE, z0, TERRASSE }) {
  const giron = GIRON,
    monte = sommet - bas > 0.5;
  if (!d.voit(a - 6, b + 6)) return;
  lesMurs(murs).forEach(({ y = 0, h, c, en, cle }, droite) => {
    const pan = (v, w, z = RUE, q = TERRASSE) => [
        ...d.a(z, en(v), v),
        ...d.a(z, en(w), w),
        ...d.a(q, en(w), w),
        ...d.a(q, en(v), v),
      ],
      haut = y + h,
      mur = sombre(c, 0.3),
      joint = sombre(c, 0.62),
      vers = droite ? -1 : 1;
    d.p(mur, pan(y - 0.4, haut + 0.1));
    if (mer) d.p(melange(sombre(c, 0.44), '#3f5a5c', 0.12), pan(y - 0.4, mer));
    /* les rangs de pierres : tous vont au même point, là-bas */
    for (let v = bas + 0.75, i = 0; v < haut - 0.3; v += 0.75, i++) {
      d.p(joint, fil(d, en, RUE, v, TERRASSE, v, 0.035), 0.6);
      for (let q = RUE + 0.5 + 1.1 * hasard(i, cle); q < TERRASSE; q += 1.25 + 0.5 * hasard(i, cle + 3))
        d.p(
          joint,
          [
            ...d.a(q, en(v), v),
            ...d.a(q, en(v + 0.75), v + 0.75),
            ...d.a(q + 0.05, en(v + 0.75), v + 0.75),
            ...d.a(q + 0.05, en(v), v),
          ],
          0.45,
        );
    }
    /* l'avancée du toit, au-dessus de la ruelle */
    const bord = (z, v, e) => d.a(z, en(v) + vers * e, v);
    d.p(sombre('#5a5c8a', 0.4), [
      ...bord(RUE, haut, 0),
      ...bord(RUE, haut - 0.12, 0.42),
      ...bord(TERRASSE, haut - 0.12, 0.42),
      ...bord(TERRASSE, haut, 0),
    ]);
    d.p('#5a5c8a', [
      ...bord(RUE, haut - 0.12, 0.42),
      ...bord(RUE, haut + 0.1, 0.42),
      ...bord(TERRASSE, haut + 0.1, 0.42),
      ...bord(TERRASSE, haut - 0.12, 0.42),
    ]);
    /* le limon : une longue pierre claire qui monte avec les marches */
    const pierre = sombre(c, 0.16);
    if (monte) {
      d.p(pierre, fil(d, en, RUE, bas + 0.1, z0 - giron, bas + 0.1, 0.16));
      d.p(pierre, fil(d, en, z0 - giron, bas + 0.1, TERRASSE - giron / 2, sommet + 0.1, 0.16));
    } else d.p(pierre, fil(d, en, RUE, bas + 0.1, TERRASSE, bas + 0.1, 0.16));
  });
}
/* la seconde arche, en haut des marches */
function laSeconde(d, { a, b, haut, TERRASSE }) {
  const v = haut + 1.8,
    P = ouverture(a, b, 0.05, v, v),
    [z, w] = [TERRASSE - 1.3, TERRASSE - 0.8];
  d.p(sombre(PIERRE, 0.42), dessous(d, P, z, w));
  d.p(sombre(PIERRE, 0.14), [...P.flatMap(q => d.a(z, ...q)), ...d.a(z, b, v + 2.3), ...d.a(z, a, v + 2.3)]);
  d.p(sombre('#5a5c8a', 0.1), [...d.a(z, a, v + 2.3), ...d.a(z, b, v + 2.3), ...d.a(z, b, v + 2.55), ...d.a(z, a, v + 2.55)]);
}
/* sous la voûte : des anneaux de pierre, de plus en plus sombres, puis le dernier que la lumière du fond éclaire */
function laVoute(d, { a, b, bas, RUE }) {
  const P = ouverture(a, b, 0.22, bas - 0.1, bas + NAISSANCE),
    N = 4;
  for (let i = 0; i < N; i++) {
    const [z, w] = [RUE + (VOUTE * i) / N, RUE + (VOUTE * (i + 1)) / N];
    d.p(sombre(PIERRE, [0.4, 0.54, 0.66, 0.5][i]), dessous(d, P, z, w));
    /* les joints, un anneau sur deux décalé */
    for (let k = 1 + (i % 2); k < P.length - 1; k += 2)
      d.p(
        sombre(PIERRE, 0.74),
        [...d.a(z, ...P[k]), ...d.a(w, ...P[k]), ...d.a(w, P[k][0], P[k][1] - 0.05), ...d.a(z, P[k][0], P[k][1] - 0.05)],
        0.5,
      );
  }
}
/* la maison qui enjambe : sa porte de pierre taillée, sa fenêtre, son toit. Vue de la rue, elle est dans l'alignement des autres. */
function laPorte(d, { a, b, bas: sol, pied, mur = '#a08aa2', sommet = sol + 5.8 }, t) {
  const bas = sol - 0.1,
    naissance = sol + NAISSANCE,
    P = ouverture(a, b, 0.22, bas, naissance),
    D = ouverture(a, b, -0.24, bas, naissance),
    c = (a + b) / 2;
  /* à l'étage : le mur continue dessous, et la porte donne sur une avancée */
  if (pied < sol - 0.5) {
    d.p(mur, boite(a - 0.02, pied - 0.4, b + 0.02, bas + 0.02));
    d.p(sombre(mur, 0.3), boite(a - 0.02, pied - 0.4, b + 0.02, pied + 0.55));
    d.p(sombre(PIERRE, 0.3), boite(a - 0.1, bas - 0.3, b + 0.1, bas));
  }
  /* le mur au-dessus de l'arc */
  d.p(mur, [...D.slice(1, -1).flat(), b + 0.02, sommet, a - 0.02, sommet]);
  d.p(sombre(mur, 0.2), boite(a, sommet - 0.35, b, sommet), 0.8);
  /* les claveaux : un clair, un sombre ; la clef dépasse */
  for (let k = 0; k < P.length - 1; k++) {
    const clef = k === (P.length - 1) >> 1;
    d.p(sombre(PIERRE, clef ? -0.02 : k % 2 ? 0.02 : 0.12), [...P[k], ...P[k + 1], ...D[k + 1], ...D[k]]);
  }
  const n = 5;
  for (const [i, k] of [
    [0, 0],
    [P.length - 1, D.length - 1],
  ])
    for (let q = 0; q < n; q++) {
      const [u, v] = [bas + ((naissance - bas) * q) / n, bas + ((naissance - bas) * (q + 1)) / n],
        l = q % 2 ? 0 : (i ? 1 : -1) * 0.16;
      d.p(sombre(PIERRE, q % 2 ? 0.12 : 0.02), [P[i][0], u, D[k][0] + l, u, D[k][0] + l, v, P[i][0], v]);
    }
  const haut = naissance + 0.94 * ((b - a) / 2 - 0.22);
  d.p(sombre(PIERRE, 0), [c - 0.17, haut - 0.08, c + 0.17, haut - 0.08, c + 0.25, haut + 0.62, c - 0.25, haut + 0.62]);
  /* le toit, d'une maison à l'autre */
  const v = sommet,
    R = [a - 0.1, v - 0.05, b + 0.1, v - 0.05, b - 0.2, v + 1, a + 0.2, v + 1];
  d.p('#5a5c8a', R);
  d.p(sombre('#5a5c8a', 0.16), barre(a + 0.1, v + 0.35, b - 0.2, v + 0.35, 0.05));
  d.p(sombre('#5a5c8a', 0.16), barre(a + 0.4, v + 0.68, b - 0.5, v + 0.68, 0.05));
  d.p(sombre('#5a5c8a', 0.42), boite(a - 0.1, v - 0.12, b + 0.1, v));
  fenetre(d, [c, v - 1.18, 0.8, 0.78], mur, 0, 0, a);
  pendre(d, a + 0.3, b - 0.3, v - 0.12, 3, a * 3, t);
}

/* de plain-pied : le sol de la galerie */
const leSol = (d, { a, b, bas, RUE, TERRASSE }) =>
  d.voit(a - 6, b + 6) &&
  d.p(sombre(PAVE, 0.12), [
    ...d.a(RUE - 0.2, a, bas),
    ...d.a(RUE - 0.2, b, bas),
    ...d.a(TERRASSE, b, bas),
    ...d.a(TERRASSE, a, bas),
  ]);

/* tout le passage. la(z, peindre, o) : poser une toile de cette ville. q : { a, b : ses deux murs ; bas, haut : le sol de chaque côté ; pied : le sol de la rue sous la porte ; z : la rue de devant ; murs : les deux maisons qui le bordent ; mer }.
   coulisse : ce qui nous cache l'autre rue s'écarte quand on y va.
   ecart(a, b) : à combien de mètres on est de ce passage, à gauche ou à droite ; 0, on est devant ou dedans. Ses murs cachent tout ce qui est derrière eux : les autres passages se peignent donc avant lui, du plus éloigné au plus proche, chacun d'un bloc. */
export function passage(la, q, coulisse, ecart = () => 0) {
  const RUE = q.z + LARGE[1],
    TERRASSE = q.z + RUE_A_RUE - LARGE[0],
    FOND = q.z + RUE_A_RUE,
    p = { pied: q.bas, ...q, RUE, TERRASSE, z0: q.z + PIED },
    /* le rang d'un morceau : à sa place si l'on est dans ce passage, avec tout son bloc sinon */
    bloc = (n, chezLui) => () => {
      const e = ecart(q.a, q.b);
      return n && !e ? chezLui : FOND + 0.02 + (0.02 * e) / (e + 20) - n * 1e-6;
    };
  return [
    la(TERRASSE, d => (q.haut - q.bas > 0.5 ? lesMarches(d, p) : leSol(d, p)), { rang: FOND + 0.05 }),
    la(TERRASSE, d => laRuelle(d, p), { coulisse, rang: bloc(0) }),
    la(TERRASSE - 0.8, d => laSeconde(d, p), { coulisse, rang: bloc(1, TERRASSE - 1.3) }),
    la(RUE + VOUTE, d => laVoute(d, p), { coulisse, rang: bloc(2, RUE + VOUTE) }),
    la(RUE, (d, t) => laPorte(d, p, t), { coulisse, rang: RUE - 0.02 }),
  ];
}
