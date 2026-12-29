/* 1. ON ARRIVE PAR LA MER. Un seul mouvement, au ras des vagues : l'horizon, puis un point de lumière, puis le phare. */
import { Oeil, ciel, etoiles, houle, nuages } from '../ciel.js';
import { T, doux, entre, halo, lumiere } from '../dessin.js';
import { TABLEAUX, heureDuFilm, noir } from '../film.js';
import { MER, MERS } from '../mers.js';
import { DANS_LA_MER, azimut, lueurDuPhare, phare, voilier } from '../phare.js';
TABLEAUX.push({
  cle: 'approche',
  nom: 'La mer',
  duree: 25.5,
  fondu: 2.6, // le temps que met le suivant à le remplacer
  heure: [0, 0.6],
  dessine(s) {
    const t = s + 4.5, // la mer n'a pas commencé quand on arrive
      { W } = T,
      Z = 330,
      Xp = 16,
      avance = doux(t, -9, 34),
      h = heureDuFilm(this, s),
      oe = Oeil({
        x: entre(-26, 3, doux(t, 0, 30)),
        y: entre(1.7, 5.2, doux(t, 6, 30)) + Math.sin(t * 0.55) * 0.16,
        z: entre(-46, Z - 47, avance),
        hz: entre(118, 142, doux(t, 6, 30)) + Math.sin(t * 0.4) * 0.5,
      });
    ciel(h, oe.hz, t);
    etoiles(oe.hz, t, doux(t, 8, 26) * 0.9);
    nuages(h, oe.hz, t, 0.9);
    /* le soleil est passé dessous ; il reste sa lueur */
    const sx = W * 0.24;
    lumiere(() => halo('#ff9a5c', sx, oe.hz + 2, 74, 0.5 * (1 - doux(t, 10, 30) * 0.7), 7, 0.42));
    const feu = { pied: DANS_LA_MER, t, h, nuit: doux(t, 6, 30) * 0.42, allume: 1 };
    const bateaux = [
      [-120, 420, 1, 0.9],
      [150, 520, 1.1, 0.7],
      [-46, 250, 0.9, 1],
      [240, 700, 1, 0.6],
    ];
    MERS[this.mer ?? MER.choix].mer(oe, h, t, {
      force: 1,
      phare: { x: Xp, z: Z, a: azimut(t) },
      chemins: [
        [sx, 1 - doux(t, 12, 30) * 0.6],
        [oe.X(Xp, Z), 0.25 + doux(t, 8, 26) * 0.7, '#ffd790', 3],
      ],
      choses: [
        { z: Z, dessin: e => phare(e, Xp, Z, feu) },
        ...bateaux.map(([x, z, k, f], i) => ({
          z,
          dessin: e =>
            voilier(e, x + t * 0.35 * (i % 2 ? 1 : -1), houle(x, z, t, 3) * 0.6, z, {
              h,
              nuit: feu.nuit,
              taille: k,
              couche: Math.sin(t * 0.7 + i * 2) * 0.05,
              feu: doux(t, 8 + i * 3, 11 + i * 3) * f,
            }),
        })),
      ],
    });
    lueurDuPhare(oe, Xp, Z, feu);
    noir(1 - doux(s, 0, 3.6));
  },
});
