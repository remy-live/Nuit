/* ═════════════ LA NUIT SANS MER ═════════════
   Une seule page, une seule toile : le film, puis le phare, sans coupure. Le film est une fonction du temps ; le phare avance pas à pas, soixante fois par seconde.
   Ici, on ne fait que tenir l'horloge, écouter les touches et montrer l'image. */
import { T, borne } from './film/dessin.js';
import { Film, TABLEAUX } from './film/film.js';
import './film/tableaux/1-approche.js';
import './film/tableaux/2-hublot.js';
import './film/tableaux/3-chambre.js';
import './film/tableaux/4-lampe.js';
import './film/tableaux/5-vide.js';
import './film/tableaux/6-reflux.js';
import './film/tableaux/7-yeux.js';
import './film/tableaux/8-vitre.js';
import { Phare } from './phare/niveau.js';
import { SORTIE } from './phare/tableaux.js';
import { Son } from './son.js';

Film.monter();
PAL[0] = '#130a26'; // ses cheveux ont la couleur de l'intro, même quand elle est loin

const $ = q => document.querySelector(q),
  page = document.documentElement,
  toile = $('#toile'),
  piste = $('#piste'),
  rendu = Rendu(toile),
  LARGE = [280, 460],
  AFFICHE = 8, // l'image qui attend, avant qu'on commence
  PASSAGE = 1.6, // le temps que met une scène à remplacer l'autre
  REGARD = 0.8; // et, dans le phare, un tableau à remplacer sa chambre
let scene = 'affiche', // affiche, film, phare, fin
  marche = false,
  t = AFFICHE,
  N = null, // le phare, quand on y est
  h = 0, // l'heure, qui ne s'arrête qu'en pause
  avant = 0,
  reste = 0,
  W = 340,
  finesse = 1, // la part des pixels de l'écran qu'on peint vraiment
  lent = 0,
  dort = 0;
/* la dernière image de la scène d'avant, qui s'efface */
const voile = { toile: document.createElement('canvas'), a: 0, duree: 1 };

/* ── l'image ── */
function peindre() {
  const g = toile.getContext('2d');
  if (scene === 'phare' || scene === 'fin') peindrePhare(g);
  else Film.peindre(t, toile, W);
  if (voile.a > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = voile.a * voile.a * (3 - 2 * voile.a);
    g.drawImage(voile.toile, 0, 0, toile.width, toile.height);
    g.globalAlpha = 1;
  }
}
/* une fois partie, on garde l'image de sa lumière sur la montagne */
const LOIN = { dessine: () => SORTIE.dessine(8.2), t: 0 };
function peindrePhare(g) {
  const cine = N.fini ? LOIN : N.cine,
    k = toile.height / 200;
  G = g;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  if (cine?.dessine) {
    T.g = g;
    T.W = W;
    T.nuit = 0;
    g.setTransform(k, 0, 0, k, 0, 0);
    cine.dessine(cine.t);
  } else if (cine) {
    g.setTransform(k, 0, 0, k, 0, 0);
    planche(cine.main, cine.temps(cine.t), W, 200, [0, 0], N.P.cire ? 'cire' : 'chemise');
    /* il fait nuit aussi dans sa main */
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = cine.nuit;
    g.fillRect(0, 0, W, 200);
    g.globalCompositeOperation = 'source-over';
  } else {
    rendu.vw0 = W;
    rendu.vh0 = 200;
    rendu.dessine(N.m, N.P, { but: N.but, fige: !marche });
  }
}
/* le cadre : tout l'écran, ou des bandes noires quand il est trop haut ou trop long */
function cadrerPage() {
  const l = page.clientWidth,
    haut = page.clientHeight;
  W = borne((200 * l) / haut, ...LARGE);
  const large = Math.min(l, (haut * W) / 200),
    q = Math.min(window.devicePixelRatio || 1, 2400 / large) * finesse;
  toile.width = Math.round(large * q);
  toile.height = Math.round(((large * 200) / W) * q);
  toile.style.width = large + 'px';
  toile.style.height = (large * 200) / W + 'px';
  peindre();
}
/* un écran trop lent : on peint moins de pixels, jamais moins d'images */
function mesurer(dt) {
  lent = dt > 1 / 40 ? lent + 1 : Math.max(0, lent - 0.25);
  if (lent > 24 && finesse > 0.45) {
    finesse *= 0.8;
    lent = 0;
    cadrerPage();
  }
}

/* ── l'horloge ── */
function tic(m) {
  const dt = Math.min((m - avant) / 1000, 0.1);
  avant = m;
  if (marche || voile.a > 0) {
    voile.a = Math.max(0, voile.a - dt / voile.duree);
    if (marche) avancer(dt);
    mesurer(dt);
    peindre();
    montrer();
  }
  if (N) Son.phare(N, h, marche);
  else Son.film(t, marche && scene === 'film');
  requestAnimationFrame(tic);
}
function avancer(dt) {
  h += dt;
  if (scene === 'film') {
    t = Math.min(t + dt, Film.duree);
    if (t >= Film.duree) entrer();
  } else if (scene === 'phare') {
    for (reste += dt; reste >= 1 / 60 && scene === 'phare'; reste -= 1 / 60) {
      const { cine } = N;
      N.pas(I);
      /* un gros plan coupe net ; un tableau se fond */
      if (N.cine !== cine && (N.cine || cine).dessine) garderImage(REGARD);
      if (N.fini) finir();
    }
  }
}

/* ── passer d'une scène à l'autre ── */
function garderImage(duree = PASSAGE) {
  voile.toile.width = toile.width;
  voile.toile.height = toile.height;
  voile.toile.getContext('2d').drawImage(toile, 0, 0);
  voile.a = 1;
  voile.duree = duree;
}
function partir() {
  marche = true;
  Son.demarrer();
  montrer();
  reveiller();
}
function film(s = 0) {
  if (scene !== 'film') garderImage();
  N = null;
  scene = 'film';
  t = borne(s, 0, Film.duree);
}
/* Doriane quitte la vitre, et c'est à toi */
function entrer() {
  garderImage();
  N = Phare();
  rendu.saut = 1;
  reste = 0;
  lacherTout();
  scene = 'phare';
  partir();
}
function finir() {
  garderImage();
  scene = 'fin';
  marche = false;
}
function basculer() {
  if (scene === 'affiche') film();
  else if (scene === 'fin') entrer();
  else if (marche) {
    marche = false;
    lacherTout();
    montrer();
    reveiller();
    return;
  }
  partir();
}
/* une scène que rien ne presse : un gros plan ou un tableau se passe d'une touche */
const passer = () => {
  if (scene === 'film') entrer();
  else if (N?.cine) N.cine.t = Math.max(N.cine.t, N.cine.duree - 0.02);
};

/* ── la barre ── */
const heureDe = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`,
  CHAPITRES = [...TABLEAUX.map(p => p.nom), 'Le phare'];
function montrer() {
  const dansLePhare = !!N,
    { fond, dessus, part } = Film.a(t),
    i = dansLePhare ? TABLEAUX.length : dessus && part > 0.5 ? dessus.i : fond.i;
  Object.assign(page.dataset, { scene, etat: marche ? 'marche' : 'pause' });
  piste.style.setProperty('--ou', (dansLePhare ? 100 : (t / Film.duree) * 100) + '%');
  piste.setAttribute('aria-valuenow', Math.round(dansLePhare ? Film.duree : t));
  piste.setAttribute('aria-valuetext', CHAPITRES[i]);
  $('#nom').textContent = `${i + 1}. ${CHAPITRES[i]}`;
  $('#temps').textContent = dansLePhare ? '' : `${heureDe(t)} / ${heureDe(Film.duree)}`;
}
/* la barre s'en va quand on regarde, ou quand on joue */
function reveiller() {
  page.dataset.barre = 'oui';
  clearTimeout(dort);
  dort = setTimeout(() => (page.dataset.barre = marche ? 'non' : 'oui'), 2200);
}
const couper = () => {
  Son.muet = !Son.muet;
  page.dataset.muet = Son.muet ? 'oui' : 'non';
  $('#son').setAttribute('aria-pressed', Son.muet);
};
const plein = () => (document.fullscreenElement ? document.exitFullscreen() : page.requestFullscreen?.())?.catch(() => {});

piste.innerHTML = TABLEAUX.map(p => `<i style="left:${(p.debut / Film.duree) * 100}%"></i>`).join('');
piste.setAttribute('aria-valuemax', Math.round(Film.duree));
const viser = e => {
  const b = piste.getBoundingClientRect();
  film(((e.clientX - b.left) / b.width) * Film.duree);
  peindre();
  montrer();
  reveiller();
};
piste.addEventListener('pointerdown', e => {
  piste.setPointerCapture(e.pointerId);
  viser(e);
});
piste.addEventListener('pointermove', e => piste.hasPointerCapture(e.pointerId) && viser(e));

/* ── les touches ── */
const I = { l: 0, r: 0, u: 0, d: 0, a: 0, up: 0, ap: 0 };
const TOUCHES = {
  arrowleft: 'l',
  arrowright: 'r',
  arrowup: 'u',
  arrowdown: 'd',
  q: 'l',
  a: 'l',
  d: 'r',
  z: 'u',
  w: 'u',
  s: 'd',
  ' ': 'a',
  e: 'a',
  enter: 'a',
};
const presse = (k, v) => {
  if (v && !I[k]) {
    if (k === 'u') I.up = 1;
    if (k === 'a') I.ap = 1;
  }
  I[k] = v;
};
const lacherTout = () => {
  for (const k of 'lruda') I[k] = 0;
  I.up = I.ap = 0;
};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(),
    bouton = e.target.closest?.('button');
  if (k === 'm') couper();
  else if (k === 'f') plein();
  else if (k === 'p' || (k === 'escape' && scene === 'phare')) e.repeat || basculer();
  else if (/^[1-9]$/.test(k)) {
    const i = k - 1;
    if (i === TABLEAUX.length) entrer();
    else {
      film(TABLEAUX[i].debut + (TABLEAUX[i - 1]?.fondu || 0));
      partir();
    }
  } else if (scene === 'phare' && marche && TOUCHES[k]) {
    if (N.cine && TOUCHES[k] === 'a') e.repeat || passer();
    else e.repeat || presse(TOUCHES[k], 1);
  } else if (bouton && (k === 'enter' || k === ' ')) return;
  else if (k === 'enter' && scene === 'film') passer();
  else if (k === ' ' || k === 'enter') e.repeat || basculer();
  else if ((k === 'arrowright' || k === 'arrowleft') && scene === 'film') {
    film(t + (k === 'arrowright' ? 1 : -1) * (e.shiftKey ? 1 / 30 : 2));
    peindre();
    montrer();
    reveiller();
  } else return;
  e.preventDefault();
});
addEventListener('keyup', e => {
  const k = TOUCHES[e.key.toLowerCase()];
  if (k) presse(k, 0);
});
addEventListener('blur', lacherTout);

/* ── les doigts ── chacun tient la touche qu'il a dessous, et glisse de l'une à l'autre sans se lever */
{
  const pad = $('#pad'),
    doigts = new Map();
  const tenir = (id, b) => {
    const a = doigts.get(id);
    if (a === b) return;
    if (a) {
      a.classList.remove('on');
      presse(a.dataset.k, 0);
    }
    if (b) {
      b.classList.add('on');
      if (b.dataset.k === 'a' && N?.cine) passer();
      else presse(b.dataset.k, 1);
      doigts.set(id, b);
    } else doigts.delete(id);
  };
  const dessous = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('#pad button');
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    tenir(e.pointerId, b);
  });
  pad.addEventListener('pointermove', e => {
    const a = doigts.get(e.pointerId),
      b = a && a.dataset.k !== 'a' && dessous(e);
    if (b && b.dataset.k !== 'a') tenir(e.pointerId, b);
  });
  for (const q of ['pointerup', 'pointercancel']) pad.addEventListener(q, e => tenir(e.pointerId, null));
  pad.addEventListener('contextmenu', e => e.preventDefault());
}

/* ── les boutons ── */
toile.addEventListener('click', () => (scene === 'phare' && marche ? N.cine && passer() : basculer()));
$('#jouer').addEventListener('click', basculer);
$('#commencer').addEventListener('click', basculer);
for (const b of document.querySelectorAll('[data-va]'))
  b.addEventListener('click', () => {
    b.blur();
    if (b.dataset.va === 'phare') return entrer();
    film();
    partir();
  });
$('#son').addEventListener('click', couper);
$('#plein').addEventListener('click', plein);
addEventListener('pointermove', e => e.target.closest?.('#pad') || reveiller());
addEventListener('pointerdown', e => e.target.closest?.('#pad') || reveiller());
addEventListener('resize', cadrerPage);
addEventListener('visibilitychange', () => document.hidden && marche && basculer());
/* touché à la souris ou au doigt, un bouton rend aussitôt les touches à Doriane */
addEventListener('click', e => e.detail && e.target.closest?.('button')?.blur());

/* une nouvelle version de la page reprend où l'on en était */
const memoire = window.claude?.hot;
memoire?.snapshot?.(() => ({ scene, t }));
const reprendre = d => {
  if (d?.scene === 'film') film(d.t);
  else if (d?.scene === 'phare') {
    entrer();
    basculer();
  }
  voile.a = 0;
  peindre();
  montrer();
};
cadrerPage();
montrer();
reveiller();
memoire?.ready ? memoire.ready(reprendre) : reprendre(memoire?.data);
requestAnimationFrame(m => {
  avant = m;
  tic(m);
});

/* pour les essais : tenir l'horloge soi-même */
window.NUIT = {
  Film,
  TABLEAUX,
  Son,
  I,
  film,
  entrer,
  passer,
  voile,
  rendu,
  basculer,
  presse,
  avancer,
  peindre,
  get N() {
    return N;
  },
  get scene() {
    return scene;
  },
  get t() {
    return t;
  },
  get finesse() {
    return finesse;
  },
};
