/* ═════════════ LA NUIT SANS MER ═════════════
   Une seule page, une seule toile : le film, le phare, puis la descente, sans coupure. Le film est une fonction du temps ; les lieux où l'on joue avancent pas à pas, soixante fois par seconde.
   Ici, on ne fait que tenir l'horloge, écouter les touches et montrer l'image. */
import { Bouton } from './bouton.js';
import { T, borne } from './film/dessin.js';
import { flou } from './film/flou.js';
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
import { Descente } from './descente/niveau.js';
import { charger } from './musique.js';
import { Son } from './son.js';
import { Atelier } from './visage/atelier.js';
import { Zone } from './zone/zone.js';
import { EN_COURS } from './zone/encours.js';

Film.monter();
PAL[0] = '#130a26'; // ses cheveux ont la couleur de l'intro, même quand elle est loin

const $ = q => document.querySelector(q),
  page = document.documentElement,
  toile = $('#toile'),
  piste = $('#piste'),
  rendu = Rendu(toile),
  LARGE = [280, 460],
  NET = 2, // deux pixels par point : ce qui est loin n'en demande pas plus, même sur un écran plus fin
  AFFICHE = 8, // l'image qui attend, avant qu'on commence
  PASSAGE = 1.6, // le temps que met une scène à remplacer l'autre
  /* quand l'image traîne, on peint moins de pixels : d'abord ce qui est loin, puis tout. [l'image, le fond], en part des pixels de l'écran */
  PALIERS = [
    [1, 1],
    [1, 0.6],
    [0.8, 0.6],
    [0.65, 0.6],
    [0.5, 0.6],
    [0.38, 0.6],
  ],
  REGARD = 0.8; // et, dans le phare, un tableau à remplacer sa chambre
let scene = 'affiche', // affiche, film, jeu, fin
  marche = false,
  t = AFFICHE,
  N = null, // le lieu où elle est, quand on joue
  essai = null, // l'étape ou la salle choisie dans la zone d'essais
  refaire = null, // de quoi refaire le lieu où l'on est, tel qu'on l'a trouvé en y entrant
  lieux = {}, // ceux où elle est déjà passée : elle les retrouve comme elle les a laissés
  carte = false, // on regarde tout, de loin
  h = 0, // l'heure, qui ne s'arrête qu'en pause
  avant = 0,
  reste = 0,
  W = 340,
  palier = 0, // où l'on en est des PALIERS
  dort = 0;
/* le panneau où l'on règle son visage */
const atelier = Atelier($('#visage'), () => marche || peindre());
/* la zone d'essais : on y choisit un tableau, et on y est */
const zone = Zone($('#essais'), $('#voisins'), {
  film(i) {
    essayer(false);
    film(i ? TABLEAUX[i].debut + TABLEAUX[i - 1].fondu : 0);
    partir();
  },
  jouer: allerA,
});
function allerA(q) {
  /* deux versions du même endroit : on les compare sans bouger */
  const ou = essai && q.endroit && essai.endroit === q.endroit ? N.ou() : undefined;
  essayer(false);
  essai = q;
  jouerA(q.monter(ou), undefined, q.monter);
}
/* la dernière image de la scène d'avant, qui s'efface */
const voile = { toile: document.createElement('canvas'), a: 0, duree: 1 };

/* ── l'image ── */
function peindre() {
  const g = toile.getContext('2d');
  if (N) peindreLeJeu(g);
  else Film.peindre(t, toile, W);
  if (voile.a > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = voile.a * voile.a * (3 - 2 * voile.a);
    g.drawImage(voile.toile, 0, 0, toile.width, toile.height);
    g.globalAlpha = 1;
  }
}
function peindreLeJeu(g) {
  const { cine } = N,
    k = toile.height / 200;
  G = g;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  if (cine) {
    T.g = g;
    T.W = W;
    T.nuit = 0;
    g.setTransform(k, 0, 0, k, 0, 0);
    cine.dessine(cine.t);
  } else {
    T.W = W;
    rendu.vw0 = W;
    rendu.vh0 = 200;
    rendu.carte = carte || N.e.carte;
    rendu.pres = atelier.ouvert ? dePres(N.P) : null;
    rendu.loupe = loupe;
    rendu.dessine(N.m, N.P, { but: N.libre ? N.but : null, fige: !marche });
    if (N.flou > 0) flou(toile, N.flou, N.m.t);
  }
}
/* pendant qu'on règle son visage : elle, de près, au milieu de la place que laisse le panneau */
function dePres(P) {
  const { width } = $('#visage').getBoundingClientRect(),
    cache = width < page.clientWidth ? width / toile.clientWidth : 0, // la part de l'image qu'il couvre
    vh = 58;
  return { x: P.x + (cache * vh * W) / 400, y: P.y - 25, vh };
}
/* combien de pixels l'écran met dans un point. Dans certaines applications, la page n'en sait rien, ou l'apprend après coup : elle annonce 1 sur un écran qui en a 3.
   On n'en peint donc jamais moins de NET, et on le redemande à chaque image. Si c'est trop pour la machine, les PALIERS sont là pour ça */
const densite = () => Math.max(NET, window.devicePixelRatio || 1);
let grain = 0;
/* le cadre : tout l'écran, ou des bandes noires quand il est trop haut ou trop long */
function cadrerPage() {
  grain = densite();
  const l = page.clientWidth,
    haut = page.clientHeight;
  W = borne((200 * l) / haut, ...LARGE);
  const large = Math.min(l, (haut * W) / 200),
    [finesse, fond] = PALIERS[palier],
    q = Math.max(Math.min(grain, 2400 / large) * finesse, Math.min(1, 1000 / large)); // et jamais plus gros qu'un point
  T.fond = fond * Math.min(1, NET / q);
  toile.width = Math.round(large * q);
  toile.height = Math.round(((large * 200) / W) * q);
  rendu.grain = borne(420 / ((large * 200) / W), 1, 1.8);
  toile.style.width = large + 'px';
  toile.style.height = (large * 200) / W + 'px';
  peindre();
}
/* le débit : on le mesure, et pendant un essai on l'affiche. Si l'image traîne, on descend d'un palier, jamais moins d'images. Et si ça ne change rien, le frein est ailleurs : on remonte. */
const debit = { n: 0, s: 0, calcul: 0, dessin: 0, avant: 0, fini: false };
/* un autre lieu, une autre mesure */
function remesurer() {
  Object.assign(debit, { n: 0, s: 0, calcul: 0, dessin: 0, avant: 0, fini: false });
  if (!palier) return;
  palier = 0;
  cadrerPage();
}
function mesurer(dt, calcul, dessin) {
  if (dt >= 0.1) return;
  debit.n++;
  debit.s += dt;
  debit.calcul += calcul;
  debit.dessin += dessin;
  if (debit.s < 1.5) return;
  const images = debit.n / debit.s,
    ms = v => (v / debit.n).toFixed(1).replace('.', ',') + ' ms';
  $('#vitesse').textContent =
    `${Math.round(images)} images/s · calcul ${ms(debit.calcul)} · dessin ${ms(debit.dessin)}` +
    (palier ? ` · palier ${palier}` : '');
  if (images < 48 && !debit.fini) {
    const inutile = debit.avant && images < debit.avant * 1.08;
    debit.fini = inutile || palier === PALIERS.length - 1;
    if (inutile) palier--;
    else if (!debit.fini) palier++;
    debit.avant = images;
    cadrerPage();
  }
  debit.n = debit.s = debit.calcul = debit.dessin = 0;
}

/* ── l'horloge ── */
function tic(m) {
  const dt = Math.min((m - avant) / 1000, 0.1);
  avant = m;
  if (grain !== densite()) cadrerPage();
  if (marche || voile.a > 0) {
    voile.a = Math.max(0, voile.a - dt / voile.duree);
    const debut = performance.now();
    if (marche) avancer(dt);
    const milieu = performance.now();
    peindre();
    mesurer(dt, milieu - debut, performance.now() - milieu);
    montrer();
    annoncer();
  }
  /* sur l'image de fin, la musique va jusqu'à sa dernière note */
  if (N) Son.jeu(N, h, marche || scene === 'fin', essai ? zone.musique : undefined);
  else Son.film(t, marche && scene === 'film');
  requestAnimationFrame(tic);
}
function avancer(dt) {
  h += dt;
  if (scene === 'film') {
    t = Math.min(t + dt, Film.duree);
    if (t >= Film.duree) entrer();
  } else if (scene === 'jeu') {
    for (reste += dt; reste >= 1 / 60 && scene === 'jeu'; reste -= 1 / 60) avancerDUnPas();
  }
}

function avancerDUnPas() {
  const { cine } = N;
  /* une direction, et on revient près d'elle */
  if (carte && (I.l || I.r || I.u || I.d || I.a)) regarder(false);
  N.pas(I);
  /* un gros plan coupe net ; un tableau se fond */
  if (N.cine !== cine && (N.cine || cine).dessine && !(N.cine || cine).net) garderImage(REGARD);
  /* elle se réveille à son dernier endroit sûr */
  if (N.reveil) {
    garderImage(PASSAGE);
    rendu.saut = 1;
    N.reveil = 0;
  }
  if (N.passe) passerLaPorte(N.passe);
  if (N.fini) finir();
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
  N = essai = null;
  scene = 'film';
  t = borne(s, 0, Film.duree);
}
/* Doriane quitte la vitre, et c'est à toi. dehors : commencer à la porte du phare */
function entrer(dehors) {
  const phare = Phare();
  essai = null;
  if (dehors !== true) return jouerA(phare, { phare });
  Object.assign(phare.P, { cire: 1 });
  Object.assign(phare.e, { grillee: 1, ouverte: 1, vu: 1, boite: 1 });
  const descente = Descente({ phare });
  jouerA(descente, { phare, descente });
}
/* on joue ici. autour : les autres lieux où elle est déjà passée · encore : de quoi refaire celui-ci */
function jouerA(lieu, autour = lieu.autour || {}, encore = null) {
  garderImage();
  N = lieu;
  refaire = encore;
  lieux = autour;
  carte = false;
  loupe = 1;
  rendu.saut = 1;
  reste = 0;
  remesurer();
  lacherTout();
  scene = 'jeu';
  partir();
}
/* d'un lieu à l'autre : la vue ne bouge pas, une image se fond dans l'autre. Sans retour, on coupe net. */
function passerLaPorte(vers) {
  if (typeof vers === 'function') {
    /* quand tout est flou, ou que du temps a passé, on glisse d'une image à l'autre */
    if (N.flou > 0.5 || N.ellipse) garderImage(PASSAGE);
    N = vers();
    refaire = vers;
    lieux = {};
    rendu.saut = 1;
    return montrer();
  }
  const { feu } = N.m.lampe,
    { phare } = lieux;
  garderImage(PASSAGE);
  N.passe = null;
  N = lieux[vers] ??= Descente({ phare, feu });
  N.arrive(feu);
  montrer();
}
function regarder(tout) {
  carte = tout;
  page.dataset.vue = tout ? 'loin' : 'pres';
  $('#loin').setAttribute('aria-pressed', tout);
}
/* la loupe : la molette, deux doigts sur le pavé tactile, ou + et −. D'un quart de la hauteur normale jusqu'à l'image d'ensemble du lieu. */
let loupe = 1;
function approcher(k) {
  if (scene !== 'jeu') return;
  loupe = Math.max(0.25, Math.min(rendu.ampleur || 1, loupe * k));
  if (Math.abs(Math.log(loupe)) < 0.06) loupe = 1; // on retombe pile sur la vue normale
  /* en pause, l'image ne vit plus : on la repeint d'un coup */
  if (marche) return;
  rendu.saut = 1;
  peindre();
}
function regler(oui) {
  if (oui && !N) entrer();
  if (oui && carte) regarder(false);
  page.dataset.visage = oui ? 'oui' : 'non';
  atelier.ouvrir(oui);
  $('#figure').setAttribute('aria-pressed', oui);
  marche || peindre();
}
function essayer(oui) {
  if (oui && atelier.ouvert) regler(false);
  if (oui && marche) basculer();
  zone.ouvrir(oui);
}
/* recommencer : au dernier repère, si le lieu en a ; sinon, le lieu comme on l'a trouvé */
function recommencer() {
  const neuf = N?.recommencer?.();
  if (neuf) jouerA(neuf, { ...lieux, descente: neuf });
  else if (refaire) jouerA(refaire(), undefined, refaire);
}
function finir() {
  if (essai && N.essai) {
    zone.faite(essai);
    return essayer(true);
  }
  garderImage();
  scene = 'fin';
  marche = false;
}
function basculer() {
  if (scene === 'affiche') film();
  else if (scene === 'fin') entrer(!!lieux.descente);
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
  CHAPITRES = TABLEAUX.map((p, i) => `${i + 1}. ${p.nom}`);
let montre = null; // l'essai dont la barre montre les voisins
function montrer() {
  const joue = !!N,
    { fond, dessus, part } = Film.a(t),
    ici = joue
      ? essai && refaire === essai.monter
        ? essai.nom
        : N.m.sc.nom
      : CHAPITRES[dessus && part > 0.5 ? dessus.i : fond.i];
  Object.assign(page.dataset, {
    scene,
    etat: marche ? 'marche' : 'pause',
    essai: essai ? 'oui' : 'non',
    refaire: joue && (refaire || N.recommencer) ? 'oui' : 'non',
  });
  if (essai !== montre) zone.entourer((montre = essai));
  piste.style.setProperty('--ou', (joue ? 100 : (t / Film.duree) * 100) + '%');
  piste.setAttribute('aria-valuenow', Math.round(joue ? Film.duree : t));
  piste.setAttribute('aria-valuetext', ici);
  $('#nom').textContent = ici;
  $('#temps').textContent = joue ? '' : `${heureDe(t)} / ${heureDe(Film.duree)}`;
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
  const k = e.key.toLowerCase();
  if (k === 't' || (k === 'escape' && zone.ouverte)) return e.repeat || essayer(!zone.ouverte);
  if (zone.ouverte) return;
  if (k === 'v' || (k === 'escape' && atelier.ouvert)) return e.repeat || regler(!atelier.ouvert);
  /* un réglage tenu au clavier garde ses flèches */
  if (e.target.closest?.('#visage') && k !== 'm') return;
  const bouton = e.target.closest?.('button');
  if (k === 'm') couper();
  else if (k === 'c' && scene === 'jeu') e.repeat || regarder(!carte);
  else if (k === '+' || k === '=') approcher(1 / 1.2);
  else if (k === '-') approcher(1.2);
  else if (k === '0') entrer(true);
  else if (k === 'f') plein();
  else if (k === 'r') e.repeat || recommencer();
  else if ((k === 'n' || k === 'b') && essai) e.repeat || zone.voisin(essai, k === 'n' ? 1 : -1);
  else if (k === 'p' || (k === 'escape' && scene === 'jeu')) e.repeat || basculer();
  else if (/^[1-9]$/.test(k)) {
    const i = k - 1;
    if (i === TABLEAUX.length) entrer();
    else {
      film(TABLEAUX[i].debut + (TABLEAUX[i - 1]?.fondu || 0));
      partir();
    }
  } else if (scene === 'jeu' && marche && TOUCHES[k]) {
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
toile.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    approcher(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.012 : 0.004)));
  },
  { passive: false },
);
addEventListener('keyup', e => {
  const k = TOUCHES[e.key.toLowerCase()];
  if (k) presse(k, 0);
});
addEventListener('blur', lacherTout);

/* ── la manette dit ce qu'on peut faire ── le bouton d'action s'allume, avec le dessin du geste ; les flèches, quand elles mènent quelque part : une échelle, un passage */
const dire = Bouton($('#pad .gestes [data-k=a]')),
  monte = $('#pad .croix [data-k=u]'),
  descend = $('#pad .croix [data-k=d]'),
  PASSER = { nom: 'Passer', signe: 'passer', discret: 1 };
function annoncer() {
  if (scene !== 'jeu' || !N) return;
  const { cine, P, but, libre, fleches } = N,
    va = cine ? {} : fleches || {};
  dire(cine ? PASSER : !libre || P.geste ? null : P.pousse > 0 && but ? { ...but, discret: 1 } : but);
  for (const [b, k] of [
    [monte, 'u'],
    [descend, 'd'],
  ])
    if (b.classList.contains('mene') !== !!va[k]) b.classList.toggle('mene', !!va[k]);
}

/* ── les doigts ── chacun tient la touche qu'il a dessous ; sur la croix, il glisse de l'une à l'autre sans se lever.
   Deux boutons montent : la flèche de la croix et le saut. Ce que fait l'un, un autre doigt sur l'autre ne le défait pas. */
{
  const pad = $('#pad'),
    doigts = new Map();
  const tenir = (id, b) => {
    const a = doigts.get(id);
    if (a === b) return;
    if (a) {
      a.classList.remove('on');
      doigts.delete(id);
      if (![...doigts.values()].some(q => q.dataset.k === a.dataset.k)) presse(a.dataset.k, 0);
    }
    if (b) {
      b.classList.add('on');
      doigts.set(id, b);
      if (b.dataset.k === 'a' && N?.cine) return passer();
      /* un doigt qui se pose est toujours un nouvel appui, même si un autre tient déjà cette touche */
      I[b.dataset.k] = 0;
      presse(b.dataset.k, 1);
    }
  };
  const dessous = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.croix button');
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    tenir(e.pointerId, b);
  });
  pad.addEventListener('pointermove', e => {
    const a = doigts.get(e.pointerId),
      b = a?.closest('.croix') && dessous(e);
    if (b) tenir(e.pointerId, b);
  });
  for (const q of ['pointerup', 'pointercancel']) pad.addEventListener(q, e => tenir(e.pointerId, null));
  pad.addEventListener('contextmenu', e => e.preventDefault());
}

/* ── les boutons ── */
toile.addEventListener('click', () => (scene === 'jeu' && marche ? N.cine && passer() : basculer()));
$('#jouer').addEventListener('click', basculer);
$('#commencer').addEventListener('click', basculer);
/* la scène du moment, sans passer par la zone d'essais */
$('#moment').textContent = EN_COURS.nom;
$('#moment').addEventListener('click', () => allerA(EN_COURS));
for (const b of document.querySelectorAll('[data-va]'))
  b.addEventListener('click', () => {
    b.blur();
    if (b.dataset.va === 'phare') return entrer();
    if (b.dataset.va === 'descente') return entrer(true);
    film();
    partir();
  });
$('#son').addEventListener('click', couper);
$('#loin').addEventListener('click', () => regarder(!carte));
$('#figure').addEventListener('click', () => regler(!atelier.ouvert));
$('#fermer').addEventListener('click', () => regler(false));
$('#deroule').addEventListener('click', () => {
  essayer(true);
  zone.derouler();
});
for (const b of document.querySelectorAll('[data-essais]')) b.addEventListener('click', () => essayer(!zone.ouverte));
$('#refaire').addEventListener('click', recommencer);
for (const b of document.querySelectorAll('[data-voisin]'))
  b.addEventListener('click', () => zone.voisin(essai, Number(b.dataset.voisin)));
/* le réglage lâché, les flèches reviennent à Doriane */
$('#visage').addEventListener('pointerup', e => e.target.matches('input[type=range]') && e.target.blur());
$('#plein').addEventListener('click', plein);
addEventListener('pointermove', e => e.target.closest?.('#pad') || reveiller());
addEventListener('pointerdown', e => e.target.closest?.('#pad') || reveiller());
addEventListener('resize', cadrerPage);
addEventListener('visibilitychange', () => {
  if (document.hidden && marche) basculer();
  Son.dormir(document.hidden);
});
/* touché à la souris ou au doigt, un bouton rend aussitôt les touches à Doriane */
addEventListener('click', e => e.detail && e.target.closest?.('button')?.blur());

/* une nouvelle version de la page reprend où l'on en était */
const memoire = window.claude?.hot;
memoire?.snapshot?.(() => ({ scene, t, dehors: N === lieux.descente }));
const reprendre = d => {
  if (d?.scene === 'film') film(d.t);
  else if (d?.scene === 'jeu') {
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

/* le film s'ouvre sur le piano : il est prêt avant qu'on commence */
charger('piano');

/* pour les essais : tenir l'horloge soi-même */
window.NUIT = {
  Film,
  TABLEAUX,
  Son,
  I,
  film,
  entrer,
  passer,
  regarder,
  regler,
  essayer,
  allerA,
  zone,
  lieux: () => lieux,
  pas: avancerDUnPas,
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
  get palier() {
    return palier;
  },
  set palier(k) {
    palier = k;
    cadrerPage();
  },
};
