/* ═════════════ SON BRAS ═════════════
   Un panneau : en haut, un des gros plans du jeu ; dessous, de quoi régler son coude. On arrête l'image où l'on veut, on glisse, et son bras change là, dans le jeu et dans tous les gros plans à la fois.
   Les réglages eux-mêmes sont ceux du moteur (MEMBRE et MESURES_DU_BRAS, dans main.js). */
import { T } from '../film/dessin.js';
import { ALLUMETTES, AMPOULE, CIRE } from '../phare/tableaux.js';
import { Reglages } from '../reglages.js';

/* [son nom, le gros plan, l'instant où elle tient l'objet, et quand on recommence] */
const PLANS = [
    ['La porte', { ...AMPOULE, feu: 1 }, 1, 3.3],
    ['Le ciré', { ...CIRE, feu: 1 }, 1.1, CIRE.duree],
    ['Les allumettes', ALLUMETTES, 0.95, ALLUMETTES.duree],
  ],
  LARGE = 280; // comme sur un téléphone debout : le plus étroit

export function AtelierDuBras(panneau) {
  const $ = q => panneau.querySelector(q),
    image = $('canvas'),
    moment = $('.moment'),
    lecture = $('.lecture');
  let plan = PLANS[0],
    t = plan[2],
    joue = false,
    avant = 0;

  const peindre = () => {
    const k = (image.clientWidth * Math.min(3, window.devicePixelRatio || 1)) / LARGE,
      g = image.getContext('2d'),
      garde = [T.g, T.W, T.nuit];
    image.width = Math.round(LARGE * k);
    image.height = Math.round(200 * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    Object.assign(T, { g, W: LARGE, nuit: 0 });
    plan[1].dessine(t);
    [T.g, T.W, T.nuit] = garde;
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
    moment.value = t / plan[3];
    peindre();
  };
  const tic = m => {
    if (!joue || panneau.hidden) return;
    const dt = Math.min(0.05, (m - avant) / 1000);
    avant = m;
    aller((t + dt) % plan[3]);
    requestAnimationFrame(tic);
  };
  const jouer = oui => {
    lecture.setAttribute('aria-pressed', oui);
    if (oui === joue) return;
    joue = oui;
    avant = performance.now();
    if (joue) requestAnimationFrame(tic);
  };
  const choisir = p => {
    plan = p;
    for (const [i, b] of [...$('.plans').children].entries()) b.setAttribute('aria-pressed', PLANS[i] === plan);
    if (!joue) aller(plan[2]);
    else t = 0;
  };
  $('.plans').append(
    ...PLANS.map(p => {
      const b = document.createElement('button');
      b.textContent = p[0];
      b.addEventListener('click', () => choisir(p));
      return b;
    }),
  );
  lecture.addEventListener('click', () => jouer(!joue));
  /* le doigt sur le temps : l'image s'arrête là */
  moment.addEventListener('input', () => {
    jouer(false);
    aller(moment.value * plan[3]);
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
