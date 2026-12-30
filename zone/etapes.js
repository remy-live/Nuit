/* ═════════════ LES ÉTAPES DU JEU ═════════════ pour y entrer directement : chacune dit où est Doriane, et ce qu'elle a déjà fait. */
import { Phare } from '../phare/niveau.js';
import { Descente } from '../descente/niveau.js';
import { Tour } from '../tour/niveau.js';
import { PAS, ou } from '../tour/plan.js';

/* dans le phare : à cet endroit, la lanterne à la main, et ceci déjà fait */
const auPhare = (nom, x, y, fait, cire = 0) => ({
  nom,
  monter() {
    const N = Phare(),
      { P } = N;
    Object.assign(N.e, { boite: 1 }, fait);
    P.cire = cire;
    N.lanterne(1);
    P.prendreLampe();
    P.poser(x, y - 0.3, 0, 0);
    P.sauf = [x, y];
    N.poser(20);
    N.autour = { phare: N };
    return N;
  },
});
const VUE = { grillee: 1, ouverte: 1, vu: 1 };
const dehors = (nom, x, y) => ({
  nom,
  monter() {
    const phare = Phare();
    phare.P.cire = 1;
    Object.assign(phare.e, { boite: 1, ...VUE });
    const N = Descente({ phare, ici: x ? [x, y] : null });
    N.autour = { phare, descente: N };
    return N;
  },
});
const autour = (nom, d) => ({
  nom,
  monter() {
    const N = Tour();
    N.essai = 1; // en haut, on revient ici
    if (d) {
      const q = PAS.find(p => d >= p[0] && d <= p[1]);
      N.poserA(ou(d), q[2] + ((q[3] - q[2]) * (d - q[0])) / (q[1] - q[0]));
    }
    return N;
  },
});

export const AU_PHARE = [
  { nom: 'Le réveil', monter: Phare },
  auPhare('L’entrée du phare', 72, 104, {}),
  auPhare('La lampe, tout en haut', 140, -432, {}),
  auPhare('La galerie', 180, -432, { grillee: 1, ouverte: 1 }),
  auPhare('Le ciré', 90, 200, VUE),
  auPhare('La porte', 96, 104, VUE, 1),
];
export const DEHORS = [
  dehors('Le premier pas dehors'),
  dehors('L’échelle et le canot', 570, 281),
  dehors('La grotte', 590, 626),
  dehors('Le toboggan', 412, 612),
  dehors('Le contrepoids', 710, 1090),
  dehors('L’épaule', 700, 1507),
  dehors('La voile', 1118, 1570),
  dehors('La poupe', 1552, 1873),
  dehors('Le fond de la mer', 1600, 2184),
  dehors('Le banc de sable', 2400, 2096),
  dehors('Les algues', 2950, 2063),
  dehors('Le chenal', 3500, 2184),
  dehors('Le bout du chemin', 4250, 2213),
];
export const AUTOUR = [
  autour('Autour du phare', 0),
  autour('Autour du phare, plus haut', 410),
  autour('Autour du phare, face au vent', 862),
  autour('Autour du phare, la galerie', 1010),
];
export const ETAPES = [...AU_PHARE, ...DEHORS, ...AUTOUR];
