/* 5. LE HUBLOT SE VIDE. Elle dort toujours. Dans la vitre, l'eau descend. Sa lumière quitte le plafond, le mur, le lit ; il ne reste que la nuit, et les braises. */
import { chambre } from '../chambre.js';
import { T, TAU, doux, entre, melange } from '../dessin.js';
import { TABLEAUX, heureDuFilm } from '../film.js';
import { poisson } from '../objets.js';
import { POISSONS, cadrer } from './3-chambre.js';
TABLEAUX.push({
  cle: 'vide',
  nom: 'Le hublot se vide',
  duree: 12.5,
  fondu: 2.4, // le temps que met le suivant à le remplacer
  heure: [1.25, 1.6],
  dessine(t) {
    const p = doux(t, 0.3, 9.6), // la mer descend dans la vitre
      k = doux(t, 0, 12.5),
      large = Math.max(1, T.W / 320),
      z = entre(large * 1.02, 1.72 * large, k),
      h = heureDuFilm(this, t),
      eau = entre(-2.6, -29, p) + Math.sin(t * 0.55) * 0.9 * (1 - p);
    cadrer(entre(160, 150, k), entre(100 / large, 104, k), z, () =>
      chambre({
        t,
        h,
        eau,
        nuitEau: 0.55,
        etoiles: doux(t, 3, 11) * 0.7,
        poissons: POISSONS(t).map(([a, u, v, s, sens, c, d]) => [
          a,
          u + p * 34,
          v + p * 26,
          s,
          1,
          melange(c, '#0a2038', 0.4),
          melange(d, '#0a2038', 0.4),
        ]),
        clair: entre(0.55, 0.42, p),
        jour: melange('#4f9fa6', '#8fb4cc', p),
        reflets: 0.65 * (1 - p),
        lampe: 0,
        nuit: 0.5,
        braise: 0.8,
        souffle: Math.sin((t * TAU) / 4.6),
      }),
    );
  },
});
