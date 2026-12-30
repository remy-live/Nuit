/* 3. ELLE DORT. On sort du rond de la vitre, et la chambre se découvre. La lampe passe au-dessus d'elle, la mer respire. */
import { HUBLOT, chambre } from '../chambre.js';
import { T, TAU, doux, entre, placer } from '../dessin.js';
import { TABLEAUX, heureDuFilm } from '../film.js';
import { azimut } from '../phare.js';
/* un petit banc qui passe et repasse, serré, et un plus gros, plus bas : le rang, x, y, la taille, le sens */
export const POISSONS = t => {
  const a = t * 0.19 + 0.4,
    s = Math.cos(a) > 0 ? 1 : -1,
    b = t * 0.13 + 2;
  return [
    ...[
      [0, 0, 0.3],
      [-6.4, 2.6, 0.25],
      [-5.2, -3, 0.23],
      [-11.4, -0.4, 0.21],
    ].map(([u, v, q], i) => [i, -1 + Math.sin(a) * 17 + u * s, 9 + v, q, s]),
    [6, 2 + Math.sin(b) * 13, 19, 0.44, Math.cos(b) > 0 ? 1 : -1],
  ];
};
/* la lampe tourne là-haut : sa lumière passe et repasse sur la trappe */
export const passage = t => 0.62 + 0.38 * Math.max(0, Math.cos(azimut(t) * 2)) ** 3;
/* cadrer : le point (x, y) de la chambre au milieu de l'image, z fois plus grand */
export const cadrer = (x, y, z, f) => placer(T.W / 2 - x * z, 100 - y * z, z, 0, f);

TABLEAUX.push({
  cle: 'chambre',
  nom: 'Elle dort',
  duree: 21,
  fondu: 2.2, // le temps que met le suivant à le remplacer
  heure: [0.7, 0.85],
  dessine(t) {
    const k = doux(t, 1.5, 16),
      z = entre(3.3, Math.max(1, T.W / 320), k),
      large = T.W / 320,
      h = heureDuFilm(this, t);
    cadrer(
      entre(HUBLOT.x, 160 + Math.sin(t * 0.12) * 1.5, k),
      entre(HUBLOT.y, 100 / Math.max(1, large) + (large > 1 ? 100 - 100 / large : 0), k),
      z,
      () =>
        chambre({
          t,
          h,
          eau: -2.6 + Math.sin(t * 0.55) * 0.9,
          poissons: POISSONS(t),
          clair: 1,
          jour: '#78a5aa',
          chaud: 0.8,
          reflets: 1,
          lampe: passage(t + 30) * 0.95,
          souffle: Math.sin((t * TAU) / 4.6),
        }),
    );
  },
});
