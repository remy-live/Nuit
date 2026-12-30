/* ═════════════ LES ÉTAPES DU JEU ═════════════ pour y entrer directement : chacune dit où est Doriane, et ce qu'elle a déjà fait. */
import { Phare } from '../phare/niveau.js';
import { REPERES } from '../descente/choses.js';
import { REPERES as REMONTEE } from '../remontee/choses.js';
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
/* d'ici à là, les repères de la descente */
const entre = (de, a) => {
  const i = nom => (nom ? REPERES.findIndex(q => q[0] === nom) : undefined);
  return REPERES.slice(i(de), i(a)).map(q => dehors(...q));
};
export const FALAISE = [dehors('Le premier pas dehors'), ...entre(REPERES[0][0], 'Le fond de la mer')];
export const FOND_DE_LA_MER = entre('Le fond de la mer', REMONTEE[0][0]);
export const VERS_LE_PORT = entre(REMONTEE[0][0]);
export const AUTOUR = [
  autour('Autour du phare', 0),
  autour('Autour du phare, plus haut', 410),
  autour('Autour du phare, face au vent', 862),
  autour('Autour du phare, la galerie', 1010),
];
