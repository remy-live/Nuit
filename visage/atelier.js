/* ═════════════ SON VISAGE ═════════════
   Un panneau à côté du jeu : on bouge un réglage, et Doriane change partout à la fois, ici, dans le jeu et dans le film.
   Les réglages eux-mêmes sont ceux du moteur (FIGURE, dans tete.js) ; ici, on ne fait que les montrer, les garder et les écrire. */
import { Reglages } from '../reglages.js';

const GROUPES = [
  [
    'Sa tête',
    [
      ['tour', 'Tournée', 0.7, 1.57, ['vers nous', 'de profil']],
      ['taille', 'Taille', -1, 1, ['petite', 'grande']],
      ['crane', 'Crâne', -1, 1, ['court', 'profond']],
      ['relief', 'Visage', -1, 1, ['plat', 'profond']],
    ],
  ],
  [
    'Forme',
    [
      ['joues', 'Joues', -1, 1, ['creuses', 'pleines']],
      ['machoire', 'Mâchoire', -1, 1, ['fine', 'large']],
      ['menton', 'Menton', -1, 1, ['court', 'long']],
      ['mentonAvance', 'Menton', -1, 1, ['effacé', 'avancé']],
    ],
  ],
  [
    'Yeux',
    [
      ['yeux', 'Taille', -1, 1, ['petits', 'grands']],
      ['ouverts', 'Paupières', -1, 1, ['lasses', 'ouvertes']],
      ['ecart', 'Écart', -1, 1, ['serrés', 'écartés']],
      ['avance', 'De profil', -1, 1, ['enfoncés', 'près du nez']],
      ['coin', 'Coin', -1, 1, ['remonté', 'tombant']],
      ['iris', 'Iris', -1, 1, ['petit', 'grand']],
    ],
  ],
  [
    'Sourcils',
    [
      ['sourcilHaut', 'Hauteur', -1, 1, ['bas', 'hauts']],
      ['sourcilDoux', 'Air', -1, 1, ['sévère', 'tendre']],
      ['sourcilEpais', 'Trait', -1, 1, ['fin', 'épais']],
    ],
  ],
  [
    'Nez',
    [
      ['nezLong', 'Longueur', -1, 1, ['court', 'long']],
      ['nezAvance', 'Relief', -1, 1, ['discret', 'marqué']],
      ['nezLarge', 'Largeur', -1, 1, ['étroit', 'large']],
      ['retrousse', 'Bout', -1, 1, ['tombant', 'retroussé']],
    ],
  ],
  [
    'Bouche',
    [
      ['bouche', 'Largeur', -1, 1, ['petite', 'grande']],
      ['levres', 'Lèvres', -1, 1, ['fines', 'pleines']],
      ['sourire', 'Coins', -1, 1, ['tristes', 'souriants']],
    ],
  ],
  ['Cheveux', [['oreilles', 'Oreilles', 0, 1, ['dégagées', 'couvertes']]]],
  [
    'Peau',
    [
      ['rose', 'Joues', 0, 1, ['pâles', 'roses']],
      ['rousseur', 'Rousseur', 0, 1, ['aucune', 'beaucoup']],
    ],
  ],
];
/* des visages tout faits, pour partir de quelque part */
const PROPOSITIONS = [
  ['Aujourd’hui', {}],
  [
    'Enfantine',
    {
      taille: 0.5,
      joues: 0.6,
      menton: -0.5,
      yeux: 0.5,
      ouverts: 0.4,
      coin: 0.5,
      sourcilHaut: 0.3,
      sourcilDoux: 0.6,
      nezLong: -0.5,
      nezAvance: -0.4,
      retrousse: 0.8,
      levres: -0.2,
      rose: 0.4,
    },
  ],
  [
    'Douce',
    { joues: 0.5, machoire: 0.3, menton: -0.2, yeux: 0.25, iris: 0.4, sourcilDoux: 0.4, retrousse: 0.4, sourire: 0.6, rose: 0.5 },
  ],
  [
    'Espiègle',
    {
      menton: -0.3,
      yeux: 0.35,
      ouverts: 0.3,
      iris: 0.5,
      sourcilHaut: 0.4,
      sourcilEpais: 0.5,
      nezLong: -0.3,
      nezAvance: -0.2,
      retrousse: 1,
      sourire: 0.4,
      rousseur: 1,
    },
  ],
  ['Décidée', { machoire: 0.4, menton: 0.25, mentonAvance: 0.5, yeux: 0.1, sourcilHaut: -0.3, sourcilEpais: 0.7, levres: 0.15 }],
];
const VUES = [0.1, 0.62, null]; // de face, de trois quarts, et comme dans le jeu

/* une tête, au milieu d'une case */
const portrait = (g, x, y, s, a) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  TETE(g, { coiffure: 'natte', tete: a, corps: a * 0.8, t: 0, vent: 0, reg: 0 });
  g.restore();
};

/* panneau : la boîte de la page · repeindre : le jeu montre son nouveau visage */
export function Atelier(panneau, repeindre) {
  const $ = q => panneau.querySelector(q),
    apercu = $('#apercu');
  $('#propositions').innerHTML = PROPOSITIONS.map(
    ([nom], i) => `<button data-i="${i}"><canvas width="128" height="128"></canvas>${nom}</button>`,
  ).join('');
  const peindreApercu = () => {
    const g = apercu.getContext('2d'),
      q = Math.min(2, window.devicePixelRatio || 1),
      w = apercu.clientWidth,
      h = apercu.clientHeight,
      c = w / VUES.length;
    apercu.width = w * q;
    apercu.height = h * q;
    g.setTransform(q, 0, 0, q, 0, 0);
    VUES.forEach((a, i) => {
      g.save();
      g.beginPath();
      g.rect(i * c, 0, c, h);
      g.clip();
      portrait(g, (i + 0.5) * c, h * 0.52, h / 190, a ?? FIGURE.tour);
      g.restore();
    });
  };
  const reglages = Reglages(panneau, {
      nom: 'Visage',
      groupes: GROUPES,
      valeurs: FIGURE,
      cle: 'nuit.visage.2',
      appliquer() {
        remodeler();
        peindreApercu();
        repeindre();
      },
    }),
    complet = r => ({ ...reglages.origine, ...r });
  /* leurs vignettes ne se peignent qu'une fois, à la première ouverture */
  const peindreLesPropositions = () => {
    const actuel = { ...FIGURE };
    panneau.querySelectorAll('#propositions canvas').forEach((c, i) => {
      remodeler(complet(PROPOSITIONS[i][1]));
      portrait(c.getContext('2d'), 64, 66, 0.68, 0.62);
    });
    remodeler(actuel);
  };

  $('#propositions').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) reglages.changer(complet(PROPOSITIONS[b.dataset.i][1]));
  });
  if (reglages.retrouve) remodeler();
  let peintes = false;
  return {
    get ouvert() {
      return !panneau.hidden;
    },
    ouvrir(oui) {
      panneau.hidden = !oui;
      if (!oui) return;
      if (!peintes) peindreLesPropositions();
      peintes = true;
      reglages.montrer();
      peindreApercu();
    },
  };
}
