/* 8. À LA VITRE. Elle s'est levée. Derrière le verre, là où il y avait la mer, il n'y a plus que le fond. Son visage flotte dessus : le verre le lui renvoie. */
import { chambre } from '../chambre.js';
import { T, TAU, aPart, reposer, dansLOmbre, doux, entre, halo, lumiere, rond } from '../dessin.js';
import { VISAGE, deDos, mainAPlat } from '../doriane.js';
import { TABLEAUX, heureDuFilm } from '../film.js';
import { cadrer } from './3-chambre.js';
/* elle s'appuie à la vitre, les deux mains à la même hauteur, les coudes un peu ouverts */
const APPUI = [
  { coude: [12.2, -1.2], main: [14.6, -11.2] },
  { coude: [11.2, -3.2], main: [11.7, -14.6] },
];
const aLaVitre = (x, y, s, o) =>
  deDos(x, y, s, {
    ...o,
    leves: APPUI,
    mains() {
      APPUI.forEach(({ main: [u, v] }, i) => {
        const f = i ? 1 : -1;
        mainAPlat(f * u, v - 5.6, 0.47, { tenue: 'chemise', sens: f, a: f * 0.06, soleil: [-0.5 * f, 0.62, 0.6] });
      });
    },
  });
TABLEAUX.push({
  cle: 'vitre',
  nom: 'À la vitre',
  duree: 11.5,
  fondu: 0,
  heure: [2, 2],
  dessine(t) {
    const k = doux(t, -1, 13),
      z = entre(2.35, 2.95, k),
      h = heureDuFilm(this, t),
      cycle = (t * TAU) / 3.8,
      souffle = Math.sin(cycle),
      /* elle cherche la mer, à gauche, à droite, puis elle voit le bateau */
      /* sa tête suit ses yeux ; le verre et son dos racontent le même mouvement */
      vers = -0.34 * doux(t, 2.7, 3.7) + 0.86 * doux(t, 4.7, 6),
      reg = -2.2 * doux(t, 2.6, 3.2) + 4.6 * doux(t, 4.6, 5.3) - 1 * doux(t, 7, 7.6),
      cligne = 1 - Math.max(...[2.75, 6.1, 9.4].map(q => doux(t, q, q + 0.07) * (1 - doux(t, q + 0.1, q + 0.24))));
    /* un reflet est aussi loin derrière la vitre qu'elle devant : pour nous, il est plus petit, et presque tout entier caché par sa tête. On n'en voit qu'un côté. */
    const reflet = () => {
      const v0 = doux(t, 0.6, 3.4);
      const visage = () =>
        VISAGE(T.g, {
          x: 177.5,
          y: 82.6 - souffle * 0.05,
          s: 0.098,
          tete: vers * 0.55,
          corps: -0.04,
          lever: 0.03 + 0.05 * doux(t, 4.4, 6.4),
          yeux: cligne * (0.92 + 0.12 * doux(t, 5, 6)),
          reg,
          coiffure: 'natte',
          vent: 0,
          t: 0,
        });
      /* un verre ajoute de la lumière et ne cache presque rien : le reflet est clair, et on voit la nuit au travers */
      aPart(156, 64, 44, 40, 0.26 * v0, 'source-over', visage);
      reposer(0.5 * v0, 'screen');
      /* sa buée, à chaque souffle */
      const v = Math.max(0, Math.sin(cycle - 1.2)) ** 1.5 * doux(t, 1, 3);
      for (const [r, q] of [
        [6.4, 0.1],
        [4.4, 0.12],
        [2.6, 0.12],
      ])
        rond('#d5e4ea', 177.6 + vers * 1.4, 86.4, r * 0.8 * (0.7 + 0.3 * v), r * 0.56 * (0.7 + 0.3 * v), q * v, 9, r);
    };
    cadrer(178, entre(83, 81, k), z, () => {
      chambre({
        t,
        h,
        eau: -40,
        sec: 1,
        etoiles: 0.95,
        poissons: [],
        clair: 0.5,
        jour: '#8fb4cc',
        reflets: 0,
        lampe: 0,
        nuit: 0.5,
        braise: 0.7,
        sansElle: 1,
        reflet,
      });
      dansLOmbre(0.34, () => aLaVitre(182, 116 - doux(t, 0, 2.2) * 0.6, 1.16, { t, souffle, tourne: vers }));
    });
    lumiere(() => halo('#ff7a3d', T.W + 30, 210, 130, 0.2 * (0.9 + 0.1 * Math.sin(t * 5)), 7));
  },
});
