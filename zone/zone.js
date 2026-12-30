/* ═════════════ LA ZONE D'ESSAIS ═════════════ (touche T)
   Hors du jeu : tout ce qu'on veut comparer ou rejouer sans refaire le chemin, rangé par rubrique et sous-rubrique. La barre du haut passe d'une rubrique à l'autre ;
   pendant un essai, elle montre ses voisins, et N et B vont au suivant et au précédent. Au bout, les musiques : on en change sans quitter le lieu. */
import { T } from '../film/dessin.js';
import { Film, TABLEAUX } from '../film/film.js';
import { MER, MERS } from '../film/mers.js';
import { FOND, PORT, VILLES } from '../decors/decors.js';
import { MORCEAUX } from '../musique.js';
import { ATTIRANCE, ENIGMES, ENNEMIS, FEU, ONDEES, TEMPS } from './enigmes.js';
import { AU_PHARE, AUTOUR, DEHORS } from './etapes.js';
import { ETATS } from './etats.js';
import { QUARTIER } from './quartier.js';

const W = 340,
  LARGE = 408,
  HAUT = 240;
const CLE = 'nuit.mer.2',
  CLE_RUBRIQUE = 'nuit.rubrique';
/* ce que la page retient d'une visite à l'autre, si elle en a le droit */
const lire = cle => {
  try {
    return Number(localStorage.getItem(cle)) || 0;
  } catch {
    return 0;
  }
};
const garder = (cle, v) => {
  try {
    localStorage.setItem(cle, v);
  } catch {
    /* tant pis */
  }
};
MER.choix = Math.min(MERS.length - 1, Math.max(0, lire(CLE)));

/* une rubrique, ses sous-rubriques, et ce qu'on y trouve : des lieux où jouer, sauf le film et ses mers. (Le film range ses tableaux au départ : on ne les lit qu'après.) */
const ranger = () => [
  { nom: 'La ville', rayons: [['Maquette : le quartier sous la pluie', QUARTIER]] },
  {
    nom: 'Les décors',
    rayons: [
      ['Le fond de la mer', FOND],
      ['Le port', PORT],
      ['Les vieilles rues', VILLES],
    ],
  },
  {
    nom: 'Les énigmes',
    rayons: [
      ['Pour commencer', ENIGMES],
      ['L’eau suit la lumière, et les leviers', ATTIRANCE],
      ['Le temps', TEMPS],
      ['La glace, la vapeur et la grande lampe', ETATS],
      ['Le feu et la pluie', FEU],
      ['Les ennemis d’eau', ENNEMIS],
      ['L’ondée, huit allures', ONDEES],
    ],
  },
  {
    nom: 'Le jeu',
    rayons: [
      ['Dans le phare', AU_PHARE],
      ['La descente', DEHORS],
      ['Autour du phare', AUTOUR],
    ],
  },
  { nom: 'Le film', rayons: [['Tableau par tableau', TABLEAUX.map((q, i) => ({ nom: `${i + 1}. ${q.nom}`, tableau: i }))]] },
  { nom: 'La mer', rayons: [['Celle du premier tableau', MERS.map((q, i) => ({ nom: q.nom, mer: i }))]] },
];

/* aller : { film(tableau), jouer(fabrique) } */
export function Zone(racine, voisins, aller) {
  const RUBRIQUES = ranger(),
    liste = racine.querySelector('.liste'),
    onglets = racine.querySelector('.rubriques'),
    faites = new Set(),
    cartes = new Map(); // ce qu'on a choisi → sa vignette
  let ouverte = false,
    ici = Math.min(RUBRIQUES.length - 1, Math.max(0, lire(CLE_RUBRIQUE))),
    aPeindre = [], // les images fixes qui manquent encore, rubrique par rubrique : une par image
    mers = [],
    rendu = null;

  const choisir = q => {
    if (q.mer != null) {
      garder(CLE, (MER.choix = q.mer));
      aller.film(0);
    } else if (q.tableau != null) aller.film(q.tableau);
    else aller.jouer(q);
  };
  const faire = (quoi, classe, ...dedans) => {
    const e = document.createElement(quoi);
    if (classe) e.className = classe;
    e.append(...dedans);
    return e;
  };
  function carte(q, r) {
    const c = faire('canvas'),
      b = faire('button', '', c, faire('span', '', q.nom));
    c.width = LARGE;
    c.height = HAUT;
    if (q.mot) b.append(faire('small', '', q.mot));
    b.addEventListener('click', () => choisir(q));
    cartes.set(q, b);
    if (q.mer != null) mers.push(c);
    else
      aPeindre[r].push(() =>
        q.monter ? photographier(q, c) : Film.peindreUn({ i: q.tableau, t: TABLEAUX[q.tableau].duree * 0.6 }, c, W),
      );
    return b;
  }
  const vues = [];
  function monter() {
    RUBRIQUES.forEach(({ nom, rayons }, r) => {
      const b = faire('button', '', nom);
      b.addEventListener('click', () => montrer(r));
      onglets.append(b);
      aPeindre[r] = [];
      const page = faire(
        'div',
        '',
        ...rayons.map(([titre, L]) =>
          faire('section', '', faire('h2', '', titre), faire('div', 'cartes', ...L.map(q => carte(q, r)))),
        ),
      );
      vues.push(page);
      liste.append(page);
    });
  }
  function montrer(r) {
    ici = r;
    garder(CLE_RUBRIQUE, r);
    vues.forEach((v, i) => (v.hidden = i !== r));
    [...onglets.children].forEach((b, i) => b.setAttribute('aria-pressed', i === r));
    racine.scrollTop = 0;
  }
  /* une étape ou une salle, telle qu'on la trouve en entrant */
  function photographier(q, c) {
    const N = q.monter();
    if (!rendu) {
      const d = document.createElement('canvas');
      d.width = LARGE;
      d.height = HAUT;
      rendu = Rendu(d);
      rendu.toile = d;
    }
    rendu.vw0 = T.W = W;
    rendu.vh0 = 200;
    rendu.saut = 1;
    rendu.dessine(N.m, N.P, { but: null, fige: true });
    c.getContext('2d').drawImage(rendu.toile, 0, 0);
  }
  /* les mers vivent, l'une après l'autre : deux par image, pour que tout reste fluide */
  let tour = 0;
  function vivre(m) {
    if (!ouverte) return;
    const choix = MER.choix;
    if (!vues[ici].hidden && vues[ici].contains(mers[0]))
      for (let k = 0; k < 2; k++) {
        const i = tour++ % mers.length;
        MER.choix = i;
        Film.peindreUn({ i: 0, t: 3 + ((m / 1000) % 14) }, mers[i], W);
      }
    MER.choix = choix;
    aPeindre[ici].shift()?.();
    requestAnimationFrame(vivre);
  }

  /* ── pendant un essai ── les voisins de q : ceux de sa rubrique, sous leurs sous-rubriques */
  const rubriqueDe = q => RUBRIQUES.findIndex(({ rayons }) => rayons.some(([, L]) => L.includes(q)));
  let montres = -1,
    musique; // rien : celle du lieu ; null : aucune
  const puces = new Map();
  const puce = (nom, geste) => {
    const b = faire('button', '', nom);
    b.addEventListener('click', geste);
    return b;
  };
  const musiques = [
    [undefined, 'celle du lieu'],
    ...Object.entries(MORCEAUX)
      .filter(([, m]) => m.nom)
      .map(([cle, m]) => [cle, m.nom]),
    [null, 'aucune'],
  ].map(([cle, nom]) => {
    const b = puce(nom, () => mettre(cle));
    b.cle = cle;
    return b;
  });
  const mettre = cle => {
    musique = cle;
    for (const b of musiques) b.setAttribute('aria-pressed', b.cle === cle);
  };
  mettre(undefined);
  function entourer(q) {
    const r = q ? rubriqueDe(q) : -1;
    voisins.hidden = r < 0;
    if (r < 0) return;
    if (r !== montres) {
      montres = r;
      puces.clear();
      voisins.replaceChildren(
        ...RUBRIQUES[r].rayons.map(([titre, L]) =>
          faire(
            'div',
            'rayon',
            faire('small', '', titre),
            ...L.map(v => {
              const b = puce(v.nom, () => choisir(v));
              puces.set(v, b);
              return b;
            }),
          ),
        ),
        faire('div', 'rayon', faire('small', '', 'Musique'), ...musiques),
      );
    }
    for (const [v, b] of puces) b.setAttribute('aria-pressed', v === q);
    const b = puces.get(q);
    voisins.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - voisins.clientWidth / 2;
  }

  return {
    entourer,
    get musique() {
      return musique;
    },
    /* le suivant (1) ou le précédent (−1), dans la même rubrique */
    voisin(q, sens) {
      const L = RUBRIQUES[rubriqueDe(q)].rayons.flatMap(([, l]) => l);
      choisir(L[(L.indexOf(q) + sens + L.length) % L.length]);
    },
    get ouverte() {
      return ouverte;
    },
    ouvrir(oui) {
      if (oui === ouverte) return;
      ouverte = oui;
      racine.hidden = !oui;
      if (!oui) return;
      if (!vues.length) {
        monter();
        montrer(ici);
      }
      for (const [q, b] of cartes) if (q.mer != null) b.setAttribute('aria-pressed', q.mer === MER.choix);
      requestAnimationFrame(vivre);
    },
    /* le fanal est allumé */
    faite(q) {
      faites.add(q);
      cartes.get(q)?.classList.add('faite');
    },
  };
}
