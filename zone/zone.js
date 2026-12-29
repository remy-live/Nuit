/* ═════════════ LA ZONE D'ESSAIS ═════════════ (touche T)
   Hors du jeu : les mers du premier tableau, à comparer en mouvement ; chaque tableau du film et chaque étape du jeu, pour y entrer directement ; et des salles d'énigmes. */
import { T } from '../film/dessin.js';
import { Film, TABLEAUX } from '../film/film.js';
import { MER, MERS } from '../film/mers.js';
import { DECORS } from '../decors/decors.js';
import { ATTIRANCE, ENIGMES, ENNEMIS, FEU } from './enigmes.js';
import { ETAPES } from './etapes.js';

const W = 340,
  LARGE = 408,
  HAUT = 240;
const CLE = 'nuit.mer.2';
/* la mer choisie, d'une visite à l'autre */
try {
  MER.choix = Math.min(MERS.length - 1, Math.max(0, Number(localStorage.getItem(CLE)) || 0));
} catch {
  /* la page n'a pas le droit de garder */
}
const choisir = i => {
  MER.choix = i;
  try {
    localStorage.setItem(CLE, i);
  } catch {
    /* tant pis */
  }
};

/* aller : { film(tableau), jouer(fabrique, nom) } */
export function Zone(racine, aller) {
  const liste = racine.querySelector('.liste'),
    faites = new Set();
  let ouverte = false,
    aPeindre = [], // les images fixes qui manquent encore : une par image
    mers = [],
    rendu = null;

  const carte = (nom, mot, clic) => {
    const b = document.createElement('button'),
      c = document.createElement('canvas'),
      n = document.createElement('span');
    c.width = LARGE;
    c.height = HAUT;
    n.textContent = nom;
    b.append(c, n);
    if (mot) {
      const s = document.createElement('small');
      s.textContent = mot;
      b.append(s);
    }
    b.addEventListener('click', clic);
    return { b, c };
  };
  const rayon = (titre, cartes) => {
    const s = document.createElement('section'),
      h = document.createElement('h2'),
      d = document.createElement('div');
    h.textContent = titre;
    d.className = 'cartes';
    d.append(...cartes.map(q => q.b));
    s.append(h, d);
    liste.append(s);
    return cartes;
  };

  function monter() {
    mers = rayon(
      'La mer du premier tableau',
      MERS.map((q, i) =>
        carte(q.nom, '', () => {
          choisir(i);
          aller.film(0);
        }),
      ),
    );
    rayon(
      'Le film',
      TABLEAUX.map((q, i) => {
        const k = carte(`${i + 1}. ${q.nom}`, '', () => aller.film(i));
        aPeindre.push(() => Film.peindreUn({ i, t: q.duree * 0.6 }, k.c, W));
        return k;
      }),
    );
    const lieux = L =>
      L.map(q => {
        const k = carte(q.nom, q.mot, () => aller.jouer(q));
        q.carte = k.b;
        aPeindre.push(() => photographier(q, k.c));
        return k;
      });
    rayon('Des décors, pour s’y promener', lieux(DECORS));
    rayon('Le jeu, étape par étape', lieux(ETAPES));
    rayon('Des énigmes', lieux(ENIGMES));
    rayon('L’eau suit la lumière, et les leviers', lieux(ATTIRANCE));
    rayon('Le feu et la pluie', lieux(FEU));
    rayon('Les ennemis d’eau', lieux(ENNEMIS));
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
    for (let k = 0; k < 2; k++) {
      const i = tour++ % mers.length;
      MER.choix = i;
      Film.peindreUn({ i: 0, t: 3 + ((m / 1000) % 14) }, mers[i].c, W);
    }
    MER.choix = choix;
    aPeindre.shift()?.();
    requestAnimationFrame(vivre);
  }

  return {
    get ouverte() {
      return ouverte;
    },
    ouvrir(oui) {
      if (oui === ouverte) return;
      ouverte = oui;
      racine.hidden = !oui;
      if (!oui) return;
      if (!mers.length) monter();
      mers.forEach((q, i) => q.b.setAttribute('aria-pressed', i === MER.choix));
      requestAnimationFrame(vivre);
    },
    /* le fanal est allumé */
    faite(q) {
      faites.add(q);
      q.carte?.classList.add('faite');
    },
  };
}
