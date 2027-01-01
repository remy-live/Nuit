/* ═════════════ LA ZONE D'ESSAIS ═════════════ (touche T)
   Hors du jeu : tout ce qu'on veut comparer ou rejouer sans refaire le chemin, rangé dans des dossiers. En haut, le chemin où l'on est, et la scène sur laquelle on travaille ;
   pendant un essai, la barre montre ses voisins de dossier, et N et B vont au suivant et au précédent. Au bout, les musiques : on en change sans quitter le lieu. */
import { T } from '../film/dessin.js';
import { Film, TABLEAUX } from '../film/film.js';
import { MER, MERS } from '../film/mers.js';
import { FOND, PORT, VILLES } from '../decors/decors.js';
import { MORCEAUX } from '../musique.js';
import { ATTIRANCE, ENIGMES, ENNEMIS, FEU, ONDEES, TEMPS } from './enigmes.js';
import { deroule } from './deroule.js';
import { AUTOUR } from './etapes.js';
import { ETATS } from './etats.js';
import { EN_COURS } from './encours.js';

const W = 340,
  LARGE = 408,
  HAUT = 240;
const CLE = 'nuit.mer.2',
  CLE_DOSSIER = 'nuit.dossier';
/* ce que la page retient d'une visite à l'autre, si elle en a le droit */
const lire = cle => {
  try {
    return localStorage.getItem(cle) || '';
  } catch {
    return '';
  }
};
const garder = (cle, v) => {
  try {
    localStorage.setItem(cle, v);
  } catch {
    /* tant pis */
  }
};
MER.choix = Math.min(MERS.length - 1, Math.max(0, Number(lire(CLE)) || 0));

/* un dossier : son nom, ce qu'il y a dedans, d'autres dossiers ou des essais, et, si l'on veut, celui dont l'image le montre. (Le film range ses tableaux au départ : on ne les lit qu'après.) */
const dossier = (nom, dedans, image) => ({ nom, dedans, image });
const ranger = () =>
  dossier('Essais', [
    dossier(
      'Le déroulé',
      deroule().map(([nom, L, k], i) => dossier(`${i + 1}. ${nom}`, L, L[k])),
    ),
    dossier('La montée du phare', AUTOUR), // un essai, pour la fin : elle n'est pas encore dans le jeu
    dossier('Les énigmes', [
      dossier('Pour commencer', ENIGMES),
      dossier('L’eau et la lumière', ATTIRANCE),
      dossier('Le temps', TEMPS),
      dossier('Glace et vapeur', ETATS),
      dossier('Le feu et la pluie', FEU),
      dossier('Les ennemis d’eau', ENNEMIS),
      dossier('L’ondée', ONDEES),
    ]),
    dossier('Les décors', [dossier('Le fond de la mer', FOND), dossier('Le port', PORT), dossier('Les vieilles rues', VILLES)]),
    dossier(
      'La mer',
      MERS.map((q, i) => ({ nom: q.nom, mer: i })),
    ),
  ]);

/* aller : { film(tableau), jouer(fabrique) } */
export function Zone(racine, voisins, aller) {
  const RACINE = ranger(),
    liste = racine.querySelector('.liste'),
    chemin = racine.querySelector('.chemin'),
    faites = new Set(),
    cartes = new Map(), // ce qu'on a choisi → sa vignette
    parent = new Map(), // un dossier, un essai → le dossier où il est rangé
    pages = new Map(); // un dossier → sa page, et les images fixes qui y manquent encore : on en peint une par image
  let ouverte = false,
    ici = RACINE,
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
  /* une image de ce qu'on y trouve, son nom, un mot */
  function vignette(q, nom, mot, geste, aPeindre) {
    const c = faire('canvas'),
      b = faire('button', '', c, faire('span', '', nom));
    c.width = LARGE;
    c.height = HAUT;
    if (mot) b.append(faire('small', '', mot));
    b.addEventListener('click', geste);
    if (q.mer != null) mers.push(c);
    else
      aPeindre.push(() =>
        q.monter ? photographier(q, c) : Film.peindreUn({ i: q.tableau, t: TABLEAUX[q.tableau].duree * 0.6 }, c, W),
      );
    return b;
  }
  function carte(q, aPeindre) {
    const b = vignette(q, q.nom, q.mot, () => choisir(q), aPeindre);
    cartes.set(q, b);
    return b;
  }
  const adresse = d => (parent.has(d) ? [...adresse(parent.get(d)), d] : [d]),
    ecrire = d =>
      adresse(d)
        .map(q => q.nom)
        .join('/');
  const compter = ({ dedans }) => {
    const n = dedans.length;
    const quoi = !dedans[0].dedans ? 'scène' : dedans[0].image ? 'chapitre' : 'dossier';
    return `${n} ${quoi}${n > 1 ? 's' : ''}`;
  };
  function tuile(d, aPeindre) {
    if (d.image) return vignette(d.image, d.nom, compter(d), () => montrer(d), aPeindre);
    const b = faire('button', '', faire('i'), faire('span', '', d.nom), faire('small', '', compter(d)));
    b.addEventListener('click', () => montrer(d));
    return b;
  }
  /* chaque dossier a sa page, faite la première fois qu'on l'ouvre ; la toute première porte aussi la scène du moment */
  function monter(d) {
    const aPeindre = [],
      page = faire('div'),
      dossiers = d.dedans.filter(q => q.dedans),
      essais = d.dedans.filter(q => !q.dedans);
    pages.set(d, { page, aPeindre });
    if (d === RACINE) {
      const b = faire('button', 'moment', faire('small', '', 'En ce moment'), faire('span', '', EN_COURS.nom));
      b.addEventListener('click', () => choisir(EN_COURS));
      page.append(b);
    }
    if (dossiers.length)
      page.append(faire('div', dossiers[0].image ? 'cartes' : 'dossiers', ...dossiers.map(q => tuile(q, aPeindre))));
    if (essais.length) page.append(faire('div', 'cartes', ...essais.map(q => carte(q, aPeindre))));
    liste.append(page);
  }
  function montrer(d) {
    ici = d;
    garder(CLE_DOSSIER, ecrire(d));
    if (!pages.has(d)) monter(d);
    for (const [q, { page }] of pages) page.hidden = q !== d;
    chemin.replaceChildren(
      ...adresse(d).map(q => {
        const b = faire('button', '', q.nom);
        if (q === d) b.setAttribute('aria-current', 'page');
        b.addEventListener('click', () => montrer(q));
        return b;
      }),
    );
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
    if (pages.get(ici).page.contains(mers[0]))
      for (let k = 0; k < 2; k++) {
        const i = tour++ % mers.length;
        MER.choix = i;
        Film.peindreUn({ i: 0, t: 3 + ((m / 1000) % 14) }, mers[i], W);
      }
    MER.choix = choix;
    pages.get(ici).aPeindre.shift()?.();
    requestAnimationFrame(vivre);
  }

  /* ── pendant un essai ── ses voisins : ceux de son dossier */
  let montres = null,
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
    const d = parent.get(q);
    voisins.hidden = !d;
    if (!d) return;
    ici = d;
    if (d !== montres) {
      montres = d;
      puces.clear();
      voisins.replaceChildren(
        faire(
          'div',
          'rayon',
          faire('small', '', d.nom),
          ...d.dedans.map(v => {
            const b = puce(v.nom, () => choisir(v));
            puces.set(v, b);
            return b;
          }),
        ),
        faire('div', 'rayon', faire('small', '', 'Musique'), ...musiques),
      );
    }
    for (const [v, b] of puces) b.setAttribute('aria-pressed', v === q);
    const b = puces.get(q);
    voisins.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - voisins.clientWidth / 2;
  }

  /* on range : qui est où, et tout ce qu'on peut jouer, dans l'ordre */
  const essais = [],
    dossiers = [RACINE];
  const parcourir = d => {
    for (const q of d.dedans) {
      parent.set(q, d);
      (q.dedans ? dossiers : essais).push(q);
      if (q.dedans) parcourir(q);
    }
  };
  parcourir(RACINE);
  ici = dossiers.find(d => ecrire(d) === lire(CLE_DOSSIER)) || RACINE;

  return {
    essais,
    entourer,
    get musique() {
      return musique;
    },
    /* le suivant (1) ou le précédent (−1), dans le même dossier */
    voisin(q, sens) {
      const L = parent.get(q).dedans;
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
      montrer(ici);
      for (const [q, b] of cartes) if (q.mer != null) b.setAttribute('aria-pressed', q.mer === MER.choix);
      requestAnimationFrame(vivre);
    },
    /* tout le jeu, chapitre après chapitre */
    derouler: () => montrer(RACINE.dedans[0]),
    /* le fanal est allumé */
    faite(q) {
      faites.add(q);
      cartes.get(q)?.classList.add('faite');
    },
  };
}
