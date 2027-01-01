/* ═════════════ SON BRAS ═════════════
   Un panneau : en haut, les gros plans du jeu, tous ensemble ou un seul ; dessous, de quoi régler son poignet, son coude, son bras. On arrête l'image où l'on veut, on glisse, et son bras change partout à la fois, ici et dans le jeu.
   Les réglages eux-mêmes sont ceux du moteur (MEMBRE et MESURES_DU_BRAS, dans main.js). */
import { T } from '../film/dessin.js';
import { ALLUMETTES, AMPOULE, CIRE } from '../phare/tableaux.js';
import { Reglages } from '../reglages.js';

/* ses gros plans : ce qu'on y voit, l'instant où elle tient l'objet, quand on recommence, et trois instants du geste, pour les voir tous d'un coup */
const PLANS = [
    { nom: 'Porte', image: { ...AMPOULE, feu: 1 }, tient: 1, fin: 3.3, instants: [0.5, 1, 1.75] },
    { nom: 'Ciré', image: { ...CIRE, feu: 1 }, tient: 1.1, fin: CIRE.duree, instants: [0.45, 0.95, 1.5] },
    { nom: 'Allumettes', image: ALLUMETTES, tient: 0.95, fin: ALLUMETTES.duree, instants: [0.45, 0.95, 1.35] },
  ],
  TOUS = { nom: 'Tous', cases: PLANS.flatMap(p => p.instants.map(t => ({ p, t }))) },
  COTE = 3, // trois cases de large, trois de haut
  LARGE = 280, // comme sur un téléphone debout : le plus étroit
  JOUR = 3; // entre les cases

export function AtelierDuBras(panneau) {
  const $ = q => panneau.querySelector(q),
    toile = $('canvas'),
    moment = $('.moment'),
    lecture = $('.lecture');
  let plan = TOUS,
    t = 0,
    joue = false,
    avant = 0,
    reste = []; // les cases qui ne sont pas encore repeintes

  /* un gros plan, à cet instant, dans ce coin de la toile */
  const poser = (image, t, x, y, k) => {
    const g = toile.getContext('2d'),
      garde = [T.g, T.W, T.nuit];
    g.setTransform(k, 0, 0, k, x, y);
    g.save();
    g.beginPath();
    g.rect(0, 0, LARGE, 200);
    g.clip();
    Object.assign(T, { g, W: LARGE, nuit: 0 });
    image.dessine(t);
    g.restore();
    [T.g, T.W, T.nuit] = garde;
  };
  const ouEst = i => [i % COTE, Math.floor(i / COTE)];
  /* toutes à la fois, ce serait trop pour un téléphone : elles se refont l'une après l'autre, et le doigt reste libre */
  const repeindre = () => {
    if (panneau.hidden || !reste.length) return;
    const i = reste.shift(),
      { p, t } = TOUS.cases[i],
      [a, b] = ouEst(i),
      q = toile.width / LARGE,
      k = (toile.width - JOUR * q * (COTE - 1)) / COTE / LARGE;
    poser(p.image, t, a * (LARGE * k + JOUR * q), b * (200 * k + JOUR * q), k);
    requestAnimationFrame(repeindre);
  };
  const peindre = () => {
    const k = (toile.clientWidth * Math.min(3, window.devicePixelRatio || 1)) / LARGE,
      [w, h] = [Math.round(LARGE * k), Math.round(200 * k)];
    if (toile.width !== w || toile.height !== h) [toile.width, toile.height] = [w, h];
    if (plan !== TOUS) {
      reste = [];
      return poser(plan.image, t, 0, 0, k);
    }
    const arretee = !reste.length;
    /* celles qui attendaient passent d'abord : en glissant, aucune n'est oubliée */
    reste = [...new Set([...reste, ...TOUS.cases.keys()])];
    if (arretee) requestAnimationFrame(repeindre);
  };
  const reglages = Reglages(panneau, {
    nom: 'Bras',
    groupes: MESURES_DU_BRAS,
    valeurs: MEMBRE,
    cle: 'nuit.bras.1',
    appliquer: () => joue || peindre(),
  });

  const aller = s => {
    t = s;
    if (plan !== TOUS) moment.value = t / plan.fin;
    peindre();
  };
  const tic = m => {
    if (!joue || panneau.hidden) return;
    const dt = Math.min(0.05, (m - avant) / 1000);
    avant = m;
    aller((t + dt) % plan.fin);
    requestAnimationFrame(tic);
  };
  const jouer = oui => {
    lecture.setAttribute('aria-pressed', oui);
    if (oui === joue) return;
    joue = oui;
    avant = performance.now();
    if (joue) requestAnimationFrame(tic);
  };
  const onglets = [TOUS, ...PLANS].map(p => {
    const b = document.createElement('button');
    b.textContent = p.nom;
    b.addEventListener('click', () => choisir(p));
    return b;
  });
  $('.plans').append(...onglets);
  const choisir = (p, ici = p.tient) => {
    plan = p;
    [TOUS, ...PLANS].forEach((q, i) => onglets[i].setAttribute('aria-pressed', q === plan));
    panneau.dataset.plan = plan === TOUS ? 'tous' : 'un';
    if (plan === TOUS) jouer(false);
    if (!joue) return aller(ici);
    t = 0;
  };
  /* toucher une case : on la voit en grand, au même instant */
  toile.addEventListener('click', e => {
    if (plan !== TOUS) return jouer(!joue);
    const { left, top, width, height } = toile.getBoundingClientRect(),
      a = Math.floor(((e.clientX - left) / width) * COTE),
      b = Math.floor(((e.clientY - top) / height) * COTE),
      c = TOUS.cases[Math.min(b, COTE - 1) * COTE + Math.min(a, COTE - 1)];
    choisir(c.p, c.t);
  });
  lecture.addEventListener('click', () => jouer(!joue));
  /* le doigt sur le temps : l'image s'arrête là */
  moment.addEventListener('input', () => {
    jouer(false);
    aller(moment.value * plan.fin);
  });
  addEventListener('resize', () => panneau.hidden || peindre());
  return {
    get ouvert() {
      return !panneau.hidden;
    },
    ouvrir(oui) {
      panneau.hidden = !oui;
      jouer(false);
      if (!oui) return;
      reglages.montrer();
      choisir(plan);
    },
  };
}
