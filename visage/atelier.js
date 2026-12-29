/* ═════════════ SON VISAGE ═════════════
   Un panneau à côté du jeu : on bouge un réglage, et Doriane change partout à la fois, ici, dans le jeu et dans le film.
   Les réglages eux-mêmes sont ceux du moteur (FIGURE, dans tete.js) ; ici, on ne fait que les montrer, les garder et les écrire. */
const GROUPES = [
  [
    'Sa tête',
    [
      ['tour', 'Tournée', 'vers nous', 'de profil', 0.7, 1.57],
      ['taille', 'Taille', 'petite', 'grande'],
      ['crane', 'Crâne', 'court', 'profond'],
      ['relief', 'Visage', 'plat', 'profond'],
    ],
  ],
  [
    'Forme',
    [
      ['joues', 'Joues', 'creuses', 'pleines'],
      ['machoire', 'Mâchoire', 'fine', 'large'],
      ['menton', 'Menton', 'court', 'long'],
      ['mentonAvance', 'Menton', 'effacé', 'avancé'],
    ],
  ],
  [
    'Yeux',
    [
      ['yeux', 'Taille', 'petits', 'grands'],
      ['ouverts', 'Paupières', 'lasses', 'ouvertes'],
      ['ecart', 'Écart', 'serrés', 'écartés'],
      ['avance', 'De profil', 'enfoncés', 'près du nez'],
      ['coin', 'Coin', 'remonté', 'tombant'],
      ['iris', 'Iris', 'petit', 'grand'],
    ],
  ],
  [
    'Sourcils',
    [
      ['sourcilHaut', 'Hauteur', 'bas', 'hauts'],
      ['sourcilDoux', 'Air', 'sévère', 'tendre'],
      ['sourcilEpais', 'Trait', 'fin', 'épais'],
    ],
  ],
  [
    'Nez',
    [
      ['nezLong', 'Longueur', 'court', 'long'],
      ['nezAvance', 'Relief', 'discret', 'marqué'],
      ['nezLarge', 'Largeur', 'étroit', 'large'],
      ['retrousse', 'Bout', 'tombant', 'retroussé'],
    ],
  ],
  [
    'Bouche',
    [
      ['bouche', 'Largeur', 'petite', 'grande'],
      ['levres', 'Lèvres', 'fines', 'pleines'],
      ['sourire', 'Coins', 'tristes', 'souriants'],
    ],
  ],
  ['Cheveux', [['oreilles', 'Oreilles', 'dégagées', 'couvertes', 0, 1]]],
  [
    'Peau',
    [
      ['rose', 'Joues', 'pâles', 'roses', 0, 1],
      ['rousseur', 'Rousseur', 'aucune', 'beaucoup', 0, 1],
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
const ORIGINE = { ...FIGURE },
  CLE = 'nuit.visage.2',
  VUES = [0.1, 0.62, null]; // de face, de trois quarts, et comme dans le jeu
const complet = r => ({ ...ORIGINE, ...r }),
  chiffre = v => String(Math.round(v * 100) / 100);

const garder = () => {
  try {
    localStorage.setItem(CLE, JSON.stringify(Object.fromEntries(Object.entries(FIGURE).filter(([k, v]) => v !== ORIGINE[k]))));
  } catch {
    /* la page n'a pas le droit de garder : tant pis, on recopiera les réglages */
  }
};
const retrouver = () => {
  try {
    const r = JSON.parse(localStorage.getItem(CLE)) || {};
    return Object.fromEntries(Object.entries(r).filter(([k, v]) => k in ORIGINE && Number.isFinite(v)));
  } catch {
    return {};
  }
};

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
    apercu = $('#apercu'),
    curseurs = new Map();
  let prevu = 0;

  $('#regler').innerHTML = GROUPES.map(
    ([nom, L]) =>
      `<fieldset><legend>${nom}</legend>${L.map(
        ([k, mot, moins, plus, min = -1, max = 1]) =>
          `<label><span>${mot}</span><i>${moins}</i><input type="range" data-r="${k}" min="${min}" max="${max}" step="0.01" aria-label="${nom}, ${mot} : de ${moins} à ${plus}"><i>${plus}</i></label>`,
      ).join('')}</fieldset>`,
  ).join('');
  for (const c of panneau.querySelectorAll('[data-r]')) curseurs.set(c.dataset.r, c);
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
  const ecrire = () => {
    const change = Object.keys(ORIGINE).filter(k => Math.abs(FIGURE[k] - ORIGINE[k]) > 0.004);
    $('#ecrit').value = change.length
      ? 'Visage : ' + change.map(k => `${k} ${chiffre(FIGURE[k])}`).join(', ')
      : 'Visage : aujourd’hui';
  };
  const montrer = () => {
    for (const [k, c] of curseurs) c.value = FIGURE[k];
    ecrire();
    peindreApercu();
  };
  /* un doigt qui glisse demande plus de visages qu'il n'y a d'images : on n'en refait qu'un par image */
  const changer = r => {
    Object.assign(FIGURE, r);
    prevu ||= requestAnimationFrame(() => {
      prevu = 0;
      remodeler();
      garder();
      montrer();
      repeindre();
    });
  };
  /* leurs vignettes ne se peignent qu'une fois, à la première ouverture */
  const peindreLesPropositions = () => {
    const actuel = { ...FIGURE };
    panneau.querySelectorAll('#propositions canvas').forEach((c, i) => {
      remodeler(complet(PROPOSITIONS[i][1]));
      portrait(c.getContext('2d'), 64, 66, 0.68, 0.62);
    });
    remodeler(actuel);
  };

  panneau.addEventListener('input', e => e.target.dataset.r && changer({ [e.target.dataset.r]: +e.target.value }));
  /* deux clics sur un réglage : il revient où il était */
  panneau.addEventListener('dblclick', e => {
    const k = e.target.closest('label')?.querySelector('input').dataset.r;
    if (k) changer({ [k]: ORIGINE[k] });
  });
  panneau.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (b?.dataset.i) changer(complet(PROPOSITIONS[b.dataset.i][1]));
    if (b?.id !== 'copier') return;
    const mot = b.textContent;
    $('#ecrit').select();
    try {
      await navigator.clipboard.writeText($('#ecrit').value);
    } catch {
      document.execCommand('copy');
    }
    b.textContent = 'Copié';
    setTimeout(() => (b.textContent = mot), 1400);
  });

  const garde = retrouver();
  if (Object.keys(garde).length) remodeler(garde);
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
      montrer();
    },
  };
}
