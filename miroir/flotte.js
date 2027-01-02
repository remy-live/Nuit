/* ═════════════ LES TROIS-MÂTS DU MIROIR ═════════════
   Le même navire deux fois, à la même place, au même aplomb, la même ligne d'eau sur la même coque : brisé dans notre monde, toutes voiles dehors et les sabords allumés dans l'autre. Dans l'eau, l'un est donc exactement sous l'autre. */
import { coque } from '../decors/choses.js';
import { BRUME, leFil, objet } from '../decors/volume.js';
import { borne, entre, hasard, melange } from '../film/dessin.js';
import { FANIONS, guirlande, surLePont } from './fete.js';

const { sin, PI } = Math;
const L = 27, // ses mesures, en mètres
  LARGEUR = 7.4,
  CREUX = 7.2,
  PONT = 6,
  EAU = -1.2; // de combien elle est dans l'eau
/* un mât : sa place, sa hauteur, son rayon */
const MATS = [
  [-7, 14, 0.3],
  [0.6, 17, 0.34],
  [7.6, 13, 0.28],
];
/* ses vergues : à quelle hauteur du mât, et quelle part de lui en envergure */
const VERGUES = [
  [0.96, 0.3],
  [0.7, 0.42],
  [0.42, 0.52],
  [0.12, 0.54],
];
/* là où est tenue sa guirlande */
const PAVOIS = [[19, 9.8, 0], ...[...MATS].reverse().map(([u, H]) => [u + 0.4, PONT + H, 0]), [-13, 8.6, 0]];
export const BOIS = {
  epave: ['#8a6058', '#744550', '#623c50', '#4d3350', '#3f2d4e', '#322646'],
  navire: ['#c48a68', '#a9665a', '#8d5058', '#6c4562', '#523a5c', '#3f2d50'],
};
export const TOILE = ['#b9a9b4', '#b1a1b0', '#a696aa', '#9a8aa3', '#8d7e9b'];
const casse = u => u > 0.3 && u < 0.54; // là où la coque de l'épave est ouverte

/* les voiles d'un mât, gonflées, chacune d'une vergue à la suivante : quelques laizes, chacune d'une seule teinte. La même laize, de haut en bas, se peint d'un geste */
function voiles(v, pose, loin, u, H) {
  const [n, m] = [TOILE.length, 4],
    S = ([k1, w1], [k0, w0], i, j) => {
      const a = (i / n) * 2 - 1,
        b = j / m,
        k = entre(k1 - 0.02, k0 + 0.03, b),
        w = entre(w1, w0, b),
        ventre = 0.13 * H * (1 - a * a) * sin(PI * borne(b * 0.86 + 0.1, 0, 1));
      return pose([u + a * H * w * 0.42 + ventre, PONT + H * k - 0.02 * H * (1 - a * a) * b, a * H * w * 0.4 - ventre * 0.5]);
    };
  TOILE.forEach((c, i) =>
    v.faces(
      melange(c, BRUME, loin),
      VERGUES.slice(1).map((bas, q) => {
        const bord = k => Array.from({ length: m + 1 }, (_, j) => S(VERGUES[q], bas, i + k, j));
        return [...bord(0), ...bord(1).reverse()];
      }),
      { nu: 1 },
    ),
  );
}
/* ce qui reste d'une voile sur une épave */
const lambeau = (v, pose, u, H) =>
  v.face(
    '#6f5f86',
    [
      [u - H * 0.13, 0.49, -H * 0.16],
      [u + H * 0.12, 0.51, H * 0.14],
      [u + H * 0.08, 0.3, H * 0.09],
      [u, 0.21, 0],
      [u - H * 0.09, 0.32, -H * 0.11],
    ].map(([a, k, c]) => pose([a, PONT + H * k, c])),
  );
/* sabords : une rangée de petits carrés, sur le flanc qu'on voit */
const sabords = (v, P, n, u0, pas, l, [b0, b1], c, vif) =>
  v.faces(
    c,
    Array.from({ length: n }, (_, i) => u0 + i * pas)
      .filter(u => vif || !casse(u))
      .map(u => [P(u, b0, -1.01), P(u + l, b0, -1.01), P(u + l, b1, -1.01), P(u, b1, -1.01)]),
    { avant: 5, nu: vif },
  );
/* des mâts, des vergues, tous ensemble. L : [d'où, où, son rayon]… Chacun, c'est deux rubans tournés vers nous : le bois, et le jour qui s'y pose */
const bois = (v, L) => {
  v.faces(
    '#6b4a44',
    L.map(([a, b, r]) => leFil(a, b, r)),
  );
  v.faces(
    '#a5745c',
    L.map(([a, b, r]) => leFil([a[0] - r * 0.3, a[1] + r * 0.3, a[2]], [b[0] - r * 0.3, b[1] + r * 0.3, b[2]], r * 0.5)),
    { avant: 0.1 },
  );
};
/* plus près que cela, on voit ses deux bords bouger l'un devant l'autre quand on marche */
const PRES = 40;
const navire = (x, z, vif, { gite = 0, tangage = 0, cap = 0.1, cle = 1, chute } = {}, pres = z < PRES) =>
  objet(
    z,
    (v, air) => {
      const coeur = [x, 1.6, z];
      const { P, pose } = coque(v, {
        ...{ L, l: LARGEUR, h: CREUX, x, z, y: EAU, gite, tangage, cap, chateau: 2.1, cle },
        tons: vif ? BOIS.navire : BOIS.epave,
        breches: vif
          ? []
          : [
              [-1, 0.33, 0.52, 0.3, 0.84],
              [-1, 0.72, 0.8, 0.46, 0.8],
            ],
        ...{ pont: 1, n: pres ? 15 : 18, m: 8, lot: pres ? 3 : 2 },
        /* d'en bas, on ne voit que le flanc qui nous regarde ; d'en haut, on voit dedans */
        o: v.oe.y < 4.2 ? { convexe: coeur } : {},
      });
      /* sa lisse, tout du long */
      for (let i = 0; i < 24; i += 4)
        v.faces(
          vif ? '#e2b184' : '#a87a62',
          [0, 1, 2, 3]
            .map(q => [(i + q) / 24, (i + q + 1) / 24])
            .filter(([a]) => vif || !casse(a))
            .map(([a, b]) => [P(a, 0.235, -1.012), P(b, 0.235, -1.012), P(b, 0.262, -1.012), P(a, 0.262, -1.012)]),
          { avant: 1.4 },
        );
      sabords(v, P, 9, 0.1, 0.088, 0.028, [0.3, 0.38], vif ? '#ffcf86' : '#1c1228', vif);
      sabords(v, P, 4, 0.05, 0.045, 0.026, [0.07, 0.16], vif ? '#ffdc9a' : '#2a1c38', vif);
      for (const [i, [u, H, r]] of MATS.entries()) {
        const debout = vif ? 1 : i === chute ? 0.09 : 0.5 + 0.5 * hasard(cle, u + 9), // ce qu'il en reste
          verg = (k, w, p = 0) => [
            pose([u - H * w * 0.42, PONT + H * k - p, -H * w * 0.4]),
            pose([u + H * w * 0.42, PONT + H * k + p, H * w * 0.4]),
          ];
        bois(v, [
          [pose([u, PONT, 0]), pose([u + 0.4, PONT + H * debout, 0]), r],
          ...(vif
            ? VERGUES
            : [
                [0.5, 0.42, 0.05 * u],
                [0.76, 0.28, 0.05 * u],
              ].filter(([k]) => k < debout)
          ).map(q => [...verg(...q), 0.13]),
        ]);
        if (vif) voiles(v, pose, borne((z - 60) / 420, 0, 0.5), u, H);
        else if (debout > 0.62) lambeau(v, pose, u, H);
        if (debout > 0.3)
          v.faces(
            vif ? '#8d7886' : '#6b5866',
            [-1, 1].flatMap(cote =>
              [-1.2, 1.2].map(e => leFil(pose([u, PONT + H * debout * 0.86, 0]), pose([u + e, 6.6, cote * 3.2]), 0.03)),
            ),
          );
      }
      bois(v, [[pose([12.6, 6.8, 0]), pose([19, 9.8, 0]), 0.24]]);
      if (vif) {
        /* il est pavoisé : de la pointe du beaupré à la poupe, en passant par la tête de ses mâts. Et de près, on voit danser sur le pont */
        for (const [i, L] of guirlande(PAVOIS, air).entries())
          v.faces(
            melange(FANIONS[i], BRUME, borne((z - 60) / 420, 0, 0.5)),
            L.map(t => t.map(pose)),
            { nu: 1, avant: 0.6 },
          );
        for (const [c, LL] of pres ? surLePont(air, cle, PONT) : [])
          v.faces(
            c,
            LL.map(L => L.map(pose)),
            { nu: 1 },
          );
      }
      if (vif)
        for (const [a, b] of [
          [
            [8, 17, 0],
            [18.4, 9.8, 0],
          ],
          [
            [8, 14, 0],
            [15.4, 8.6, 0],
          ],
        ])
          v.face('#cdbccb', [pose(a), pose(b), pose([a[0] + 1.4, 8.4, 0.4])], { brume: 0.6 });
    },
    { ligne: 0, pres },
  );
/* les deux visages d'un même navire, à la même place. Celui qui danse est peint à l'heure de la fête (fete.js) */
export const deux = ([x, z, o]) => ({ x, z, cle: o.cle ?? 1, epave: navire(x, z, false, o), navire: navire(x, z, true, o) });
/* où est le pied du mât qui est tombé, sur son navire */
export const piedDuMat = ([x, z, { chute }]) => [x + MATS[chute][0], PONT + EAU + MATS[chute][1] * 0.09, z];
