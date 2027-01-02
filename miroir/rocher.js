/* ═════════════ LE ROCHER DU MIROIR ═════════════
   La même pierre que la falaise du phare : des dalles dressées, dont la mer a usé les angles. Ce qu'elle couvrait est plus sombre ; à sa ligne, des coquillages et des algues sont restés.
   Il est des deux côtés de l'eau, et il ne change pas. Dessus, sa crête est exactement la ligne où elle marche (ROCHER, dans plan.js). */
import { borne, entre, hasard, melange } from '../film/dessin.js';
import { ROCHER, SABLE } from './plan.js';

const { sin, max, min, abs, floor } = Math;
const [HAUT, CLAIR, FACE, OMBRE, CREUX, NOIR] = ['#98a1c9', '#6c76a2', '#566089', '#414a72', '#2f365a', '#1f2446'],
  LAISSE = melange(OMBRE, '#22323f', 0.62), // ce que la mer couvrait
  COQUILLE = melange(LAISSE, '#c3bfd0', 0.8),
  ALGUES = ['#3d6b5b', '#5d6a3f'],
  PROFOND = '#0f1f3a'; // dans l'eau, sa couleur s'enfonce
/* son milieu, en mètres ; tout le reste se compte depuis là */
export const ROC = (ROCHER[0][0] + ROCHER.at(-1)[0]) / 2;
const PROFIL = ROCHER.map(([u, h]) => [u - ROC, h]),
  [G, D] = [PROFIL[1][0], PROFIL.at(-1)[0]],
  PLAGE = SABLE[1] - ROC, // jusque-là, il est sur le sable ; après, dans l'eau
  USURE = 0.5, // de combien ses angles sont arrondis
  MAREE = 0.62; // jusqu'où la mer montait
const crete = x => {
  const i = borne(PROFIL.findIndex(q => q[0] >= x) - 1, 1, PROFIL.length - 2),
    [[a, h], [b, k]] = [PROFIL[i], PROFIL[i + 1]];
  return entre(h, k, borne((x - a) / (b - a), 0, 1));
};
/* le haut d'une dalle : un peu sous la crête, pour qu'on voie ses pieds */
const sousLaCrete = x => max(0, 0.95 * crete(x) - 0.14);
/* la pierre, derrière ses dalles ; son coin est usé, lui aussi */
const CRETE = [[G + 0.02, crete(G) - 0.42], [G + 0.14, crete(G) - 0.1], [G + 0.4, crete(G + 0.4)], ...PROFIL.slice(2)];

/* ses dalles, de la plus lointaine à la plus proche. x0, x1 : d'où à où ; z : sa face ; h0, h1 : sa hauteur, de chaque côté ; k : où est son arête ; e : son épaisseur */
const dalle = (x0, x1, z, h0, h1, k, e) => ({ x0, x1, z, h0, h1, k, e });
const DEBOUT = [
    [G, -3.5, -1.0, 0.62],
    [-1.5, 0.7, -1.15, 0.66],
    [2.5, 3.9, -1.1, 0.6],
    [3.9, D - 0.1, -0.9, 0.5],
    [-3.5, -1.5, -1.7, 0.4],
    [0.7, 2.5, -1.75, 0.45],
  ].map(([x0, x1, z, k]) => dalle(x0, x1, z, sousLaCrete(x0), sousLaCrete(x1), k, 1.6)),
  TOMBEES = [
    dalle(-4.5, -2.5, -2.5, 1.5, 1.35, 0.6, 1),
    dalle(-0.4, 1.5, -2.6, 1.1, 1.25, 0.42, 1),
    dalle(1.9, 3.2, -2.3, 0.55, 0.5, 0.55, 1),
  ];

/* jusqu : seulement les dalles qui commencent avant là */
export function rocher(v, jusqu = D) {
  const ton = c => (v.sous ? melange(c, PROFOND, 0.38) : c),
    face = (c, L, a) => v.face(ton(c), L, a);
  /* derrière les dalles, et entre elles */
  const derriere = (c, e, z) => face(c, [...CRETE.map(([x, y]) => [x, max(0, y - e), z]), [D, 0, z], [G, 0, z]]);
  derriere(HAUT, 0, 0.1);
  derriere(OMBRE, 0.1, 0.05);
  for (const q of [...DEBOUT, ...TOMBEES]) if (q.x0 < jusqu) uneDalle(v, face, ton, q);
}
function uneDalle(v, face, ton, { x0, x1, z, h0, h1, k, e }) {
  const cle = abs(Math.round(x0 * 9)) + 3,
    r = min(USURE, (x1 - x0) * 0.3, max(h0, h1) * 0.4),
    fond = z + e,
    /* un coin usé : deux facettes. s : de quel côté est l'arête */
    coin = (x, h, s) => [
      [x - 0.01 * s, h - r, z - 0.02],
      [x + 0.25 * r * s, h - 0.27 * r, z],
      [x + r * s, h, z - 0.06],
    ],
    gauche = coin(x0, h0, 1),
    droite = coin(x1, h1, -1),
    xe = entre(x0, x1, k),
    he = entre(h0, h1, k),
    arete = [xe, he - 0.03, z - 0.42],
    pied = [
      [x0 - 0.05, 0, z - 0.22],
      [xe + 0.12, 0, z - 0.64],
      [x1 + 0.05, 0, z - 0.22],
    ],
    devant = [...gauche, arete, ...[...droite].reverse()];
  /* ses deux côtés, puis ce qui s'arrondit vers le ciel, puis sa tablette */
  for (const [x, h, L, p, s] of [
    [x0, h0, gauche, pied[0], 1],
    [x1, h1, droite, pied[2], -1],
  ]) {
    const [bas, haut] = [
      [x + 0.3 * r * s, h - 0.6 * r, fond],
      [x + 0.9 * r * s, h + 0.1, fond],
    ];
    face(CREUX, [bas, L[0], p, [p[0], 0, fond]]);
    face(FACE, [bas, haut, ...[...L].reverse()]);
  }
  face(HAUT, [[x0 + 0.9 * r, h0 + 0.1, fond], [x1 - 0.9 * r, h1 + 0.1, fond], droite[2], arete, gauche[2]]);
  /* la joue claire, la joue sombre */
  face(k > 0.5 ? CLAIR : FACE, [...gauche, arete, pied[1], pied[0]]);
  face(OMBRE, [arete, ...[...droite].reverse(), pied[2], pied[1]]);
  /* une couche, et la fente qui la suit */
  const c = 0.35 + 0.35 * hasard(cle, 3),
    sur = [xe + 0.05, he * c - 0.03, z - 0.53];
  face(melange(FACE, HAUT, 0.35), [
    [x0 + 0.02, h0 * c, z - 0.1],
    sur,
    [sur[0], sur[1] - 0.06, sur[2]],
    [entre(x0, xe, 0.4), h0 * c - 0.06, z - 0.28],
  ]);
  face(melange(OMBRE, NOIR, 0.5), [sur, [entre(xe, x1, 0.7), h1 * c, z - 0.25], [sur[0], sur[1] - 0.09, sur[2]]]);
  /* l'usure : un bord clair, qui mord un peu sur les joues */
  const mord = devant.map(([x, y, w], i) => [
    entre(x, xe, 0.04),
    y - r * (i && i < devant.length - 1 ? 0.24 + 0.12 * hasard(i, cle + 9) : 0.14),
    w - 0.03,
  ]);
  face(HAUT, [...devant, ...mord.reverse()]);
  maree(v, face, ton, pied, min(MAREE, h0 * 0.62), cle);
}
/* ce que la mer a laissé, au pied d'une dalle. h : jusqu'où elle montait là */
function maree(v, face, ton, pied, h, cle) {
  const n = 12,
    sur = (t, y) => {
      const i = min(1, floor(2 * t)),
        [a, b] = [pied[i], pied[i + 1]];
      return [entre(a[0], b[0], 2 * t - i), y, entre(a[2], b[2], 2 * t - i) + 0.1 * y - 0.02];
    },
    large = pied[2][0] - pied[0][0],
    plusieurs = (combien, graine, f) =>
      Array.from({ length: Math.round(combien * large) }, (_, i) => f(j => hasard(i, cle + graine + j), i));
  face(LAISSE, [
    ...Array.from({ length: n + 1 }, (_, i) => sur(i / n, h * (0.82 + 0.18 * sin(i * 1.3 + cle) + 0.16 * hasard(i, cle)))),
    ...pied.map(([x, , z]) => [x, 0, z - 0.02]).reverse(),
  ]);
  v.faces(
    ton(COQUILLE),
    plusieurs(4.5, 20, o => {
      const [x, y, z] = sur(0.03 + 0.94 * o(0), h * (0.72 + 0.62 * o(1))),
        r = 0.03 + 0.035 * o(2);
      return [
        [x - r, y, z],
        [x, y + 1.3 * r, z],
        [x + r, y, z],
        [x, y - r, z],
      ];
    }),
  );
  for (const [q, c] of ALGUES.entries())
    v.faces(
      ton(c),
      plusieurs(q ? 0.45 : 0.9, 30 + 10 * q, o => {
        const [x, y, z] = sur(0.05 + 0.9 * o(0), h * (0.75 + 0.3 * o(1))),
          l = h * (0.3 + 0.4 * o(2));
        return [
          [x - 0.07, y, z],
          [x + 0.07, y, z],
          [x + 0.045, y - 0.6 * l, z],
          [x + 0.01, y - l, z],
          [x - 0.04, y - 0.55 * l, z],
        ];
      }),
    );
  /* l'eau s'arrête contre lui */
  if (v.sous || pied[2][0] < PLAGE) return;
  const L = pied.map(([x, , z], i) =>
    x < PLAGE ? [PLAGE, 0, entre(z, pied[i + 1][2], (PLAGE - x) / (pied[i + 1][0] - x))] : [x, 0, z],
  );
  v.face('#b9d3dc', [...L.map(([x, , z]) => [x, 0.014, z]), ...L.map(([x, , z]) => [x, -0.014, z - 0.05]).reverse()], 0.5);
}
