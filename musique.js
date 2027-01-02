/* ═════════════ LA MUSIQUE ═════════════
   Une douzaine de morceaux, et le lieu ou le moment de chacun : tout se choisit ici. Un morceau se joue une fois, puis se tait : on entend la mer, le vent et les accords du jeu ; il revient plus tard.
   Quitté en route, il reprend là où il en était. Tant qu'il n'est pas chargé, ou s'il manque, le jeu garde ses accords. */

import { cloche } from './film/dessin.js';
import { NAVIRES, RECUL, TOUR } from './miroir/plan.js';

/* fichier : dans musique/ ; force : pour qu'ils s'entendent tous pareil ; entree, sortie : le temps d'arriver et de partir, en secondes */
export const MORCEAUX = {
  piano: { nom: 'Nocturnal Wonder', fichier: 'piano', force: 0.95, entree: 0.4, sortie: 5 },
  harmonie: { nom: 'The Unresolved Harmony', fichier: 'harmonie', force: 0.75, entree: 5, sortie: 5 },
  cathedrale: { nom: 'Vast Cathedral Silence', fichier: 'cathedrale', force: 0.9, entree: 3, sortie: 6 },
  lagon: { nom: 'Luminous Underwater Bloom', fichier: 'lagon', force: 0.7, entree: 3, sortie: 5 },
  /* le piano, c'est elle ; le reste, c'est la mer. Plus elle descend, plus il flotte. */
  grotte: { nom: 'Drops in the Dark Stone Room', fichier: 'grotte', force: 0.8, entree: 3, sortie: 5 },
  sable: { nom: 'Moonlight on Wet Sand', fichier: 'sable', force: 0.85, entree: 3, sortie: 5 },
  algues: { nom: 'Weightless Descent', fichier: 'algues', force: 0.8, entree: 4, sortie: 5 },
  vagues: { nom: 'A Minor Nocturnal', fichier: 'vagues', force: 0.85, entree: 2, sortie: 4 },
  reflet: { nom: 'Lagging Reflection', fichier: 'reflet', force: 0.7, entree: 4, sortie: 6 },
  /* le miroir : un seul air, des deux côtés. À l'endroit chez les navires, il danse ; côté épaves, il va à l'envers, presque deux fois plus lent, et plus grave. double : l'autre face ; allure : sa vitesse à elle ; debut : où il commence la première fois, pour qu'on entende d'abord son plus beau thème */
  lanternes: {
    nom: 'Lanterns over the Sea',
    fichier: 'lanternes',
    force: 0.85,
    entree: 4,
    sortie: 5,
    repos: 3,
    double: 'envers',
  },
  envers: {
    ...{ nom: 'Lanterns over the Sea, à l’envers', fichier: 'lanternes-envers', force: 0.85, entree: 4, sortie: 5, repos: 3 },
    ...{ double: 'lanternes', allure: RECUL, debut: 141 },
  },
  /* pris juste avant son sommet : on découvre tout le chemin parcouru */
  sommet: { nom: 'The Final Note', fichier: 'finale', force: 0.85, entree: 3, sortie: 3, repos: Infinity },
};

const REPOS = 75, // le silence avant qu'un morceau revienne
  COUPURE = 211.9, // l'instant où tout s'arrête dans le grand final, avant sa dernière note
  LEVEE = 14; // on recule pendant quatorze secondes : quand l'image s'arrête, la musique aussi

/* ce qui se joue en ce moment : [morceau, où il doit en être, étouffé]. Le deuxième ne sert que si l'image le commande ; le troisième, de 0 à 1 : de combien on l'entend à travers l'eau. */
const LIEUX = {
  /* la peur, dans le noir ; puis le piano, dès qu'elle a sa lumière */
  'Le phare': N => [N.m.lampe.feu ? 'piano' : 'harmonie'],
  /* la descente s'ouvre sur tout le paysage ; dans l'œil, des gouttes. En bas, le piano sur le sable, les algues, les vagues devant le chenal. Le corail s'éveille avec un chant sous l'eau ; au port, le piano revient, puis le sommet. */
  'La descente'({ e, fini, P: { x, y } }) {
    const { maree, e: s } = e.suite;
    if (s.fin) return ['sommet', fini ? null : COUPURE - LEVEE + s.fin];
    if (s.eveil && !maree.parti) return ['lagon'];
    if (x > 6480 && y < 300) return ['piano'];
    if (x > 1480 && y > 1960) return [x < 2900 || x > 3900 ? 'sable' : x < 3560 ? 'algues' : 'vagues'];
    return [x < 650 && y > 545 && y < 760 ? 'grotte' : 'cathedrale'];
  },
  'Autour du phare': () => ['cathedrale'],
  /* la chute, sans rien ; puis les gouttes, dans le noir ; et quand on recule, tout ce qu'il y a sous la ville */
  'Sous la ville': ({ e }) => [e.fin ? 'cathedrale' : e.tombee > 2.5 ? 'grotte' : null],
  'Les bancs de sable': () => ['sable'],
  'Le cimetière des bateaux': () => ['harmonie'],
  /* elle tombe, et le morceau s'arrête ; au réveil, rien ; puis le piano, quand elle a repris sa lanterne */
  'La lune et la voile': ({ e }) => [e.scene === 'suite' ? 'piano' : e.tombee ? null : 'harmonie'],
  /* le monde se retourne, et la musique avec lui. Le temps du demi-tour, on passe à travers l'eau */
  'Le miroir': ({ e }) => [
    e.scene === 'eveil' ? null : e.cote === NAVIRES ? 'lanternes' : 'envers',
    null,
    e.scene === 'tour' ? cloche(e.depuis, TOUR.debut, TOUR.passe - 0.2, TOUR.passe + 0.2, TOUR.fin) : 0,
  ],
  'La forêt d’algues': () => ['algues'],
  'Le jardin de corail': () => ['lagon'],
  'La mémoire de l’eau': () => ['reflet'],
  'Le port à sec': () => ['piano'],
  'En couleurs': () => ['piano'],
  'Estampe bleue': () => ['piano'],
};
export const musiqueDuLieu = N => LIEUX[N.m.sc.nom]?.(N) || [null];
/* le film et le piano durent autant l'un que l'autre, et le piano se tait quand la lampe meurt */
export const musiqueDuFilm = t => ['piano', t];

/* un silence d'un instant : joué pendant le tout premier geste, il donne à la page le droit de jouer la suite */
const RIEN = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQIAAAAAAA==';

/* fichier → son adresse une fois chargé, ou null s'il manque ; rien tant qu'il est en route */
const charges = new Map();
export function charger(quoi) {
  const { fichier } = MORCEAUX[quoi];
  if (!charges.has(fichier)) {
    charges.set(fichier, undefined);
    fetch(`musique/${fichier}.mp3`)
      .then(r => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then(b => charges.set(fichier, URL.createObjectURL(b)))
      .catch(() => charges.set(fichier, null));
  }
  return charges.get(fichier);
}

/* ce qu'on entend encore à travers l'eau, en hertz ; et tout, quand rien n'étouffe */
const [SOURD, CLAIR] = [320, 18000],
  VIRE = 0.7; // le temps qu'il faut à un air pour passer d'une face à l'autre
/* deux platines : pendant que l'une s'efface, l'autre arrive */
export function Musique(ac, sortie) {
  const eau = ac.createBiquadFilter();
  eau.type = 'lowpass';
  eau.frequency.value = CLAIR;
  eau.connect(sortie);
  const reprises = new Map(), // morceau → où il en était
    platines = [0, 1].map(() => {
      const son = new Audio(RIEN),
        g = ac.createGain();
      g.gain.value = 0;
      ac.createMediaElementSource(son).connect(g).connect(eau);
      son.play().catch(() => {});
      const p = { son, g, morceau: null, part: 0 };
      son.addEventListener('ended', () => son.ended && finir(p));
      return p;
    });
  let voulu = null,
    ici = null, // la platine qu'on écoute
    derniere = null,
    pasAvant = 0, // rien ne commence avant cette heure
    arret = 0;

  /* il est allé jusqu'au bout */
  function finir(p) {
    if (!p.morceau) return;
    const { repos = REPOS } = MORCEAUX[p.morceau];
    reprises.delete(p.morceau);
    p.morceau = null;
    if (p !== ici) return;
    ici = null;
    pasAvant = ac.currentTime + repos;
  }
  function quitter(p, s = MORCEAUX[p.morceau].sortie) {
    const t = ac.currentTime;
    p.g.gain.cancelScheduledValues(t);
    p.g.gain.setTargetAtTime(0, t, s / 4);
    p.part = t + s * 1.5;
  }
  function lancer(quoi, ou, entree = MORCEAUX[quoi].entree) {
    const { force, debut = 0, double } = MORCEAUX[quoi],
      t = ac.currentTime,
      encore = platines.find(q => q.morceau === quoi); // il s'effaçait à peine : il remonte
    ici = encore || platines.find(q => !q.morceau) || platines.find(q => q !== derniere);
    derniere = ici;
    ici.g.gain.cancelScheduledValues(t);
    if (!encore) {
      ici.son.src = charger(quoi);
      ici.son.currentTime = ou ?? reprises.get(quoi) ?? debut;
      ici.morceau = quoi;
      ici.g.gain.setValueAtTime(0, t);
    }
    ici.part = 0;
    ici.g.gain.setTargetAtTime(force, t, entree / 3);
    if (double) charger(double); // pour pouvoir le retourner à tout instant
  }
  /* où en est, sur l'autre face, ce qu'on entend en ce moment : le même instant, vu de l'autre bout */
  function auDos({ son, morceau }, quoi) {
    const [a, b] = [morceau, quoi].map(q => MORCEAUX[q].allure ?? 1);
    return Math.max(0, ((son.duration - son.currentTime) * a) / b) || 0;
  }
  const tourner = p => p.son.paused && !p.son.ended && p.son.play().catch(() => {});
  const suspendre = () => platines.forEach(p => p.son.pause());

  /* à chaque image. quoi : le morceau, ou null ; ou : l'endroit exact, quand l'image le commande. Rend vrai quand la musique mène : le jeu lui laisse alors les notes. */
  function suivre([quoi, ou = null, etouffe = 0], marche) {
    const t = ac.currentTime;
    eau.frequency.setTargetAtTime(CLAIR * (SOURD / CLAIR) ** etouffe, t, 0.05);
    if (!marche) {
      /* le temps que le son s'efface, puis on arrête les platines */
      arret ||= t + 0.8;
      if (t > arret) suspendre();
      return !!ici;
    }
    arret = 0;
    const adresse = quoi && charger(quoi);
    /* en attendant le nouveau, on garde l'ancien */
    if (quoi !== voulu && adresse !== undefined) {
      voulu = quoi;
      pasAvant = 0;
      const vire = ici && quoi && MORCEAUX[ici.morceau].double === quoi,
        la = vire ? auDos(ici, quoi) : null;
      if (ici) quitter(ici, vire ? VIRE : undefined);
      ici = null;
      if (vire && adresse) lancer(quoi, la, VIRE);
    }
    for (const p of platines)
      if (p.part && t > p.part) {
        reprises.set(p.morceau, p.son.currentTime);
        p.morceau = null;
        p.part = 0;
        p.son.pause();
      }
    if (!ici && adresse && (t >= pasAvant || ou != null)) lancer(quoi, ou);
    /* l'image a sauté : la musique saute avec elle */
    if (ici?.morceau === quoi && ou != null && Math.abs(ici.son.currentTime - ou) > 0.4) ici.son.currentTime = ou;
    for (const p of platines) if (p.morceau) tourner(p);
    return !!ici;
  }
  /* où en est l'air qu'on entend, à l'endroit, en secondes ; rien s'il n'a pas deux faces */
  const endroit = () => {
    const { double, allure } = MORCEAUX[ici?.morceau] ?? {};
    if (!double || !ici.son.duration || ici.son.paused) return null;
    return allure ? (ici.son.duration - ici.son.currentTime) * allure : ici.son.currentTime;
  };
  return { suivre, suspendre, endroit };
}
