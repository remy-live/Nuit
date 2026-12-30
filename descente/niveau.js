/* ═════════════ NIVEAU 2 · LA DESCENTE ═════════════
   De la porte du phare au fond de la mer, sans une coupure : l'escalier, l'échelle d'amarrage et le canot pendu, la grotte, le toboggan, le mât en travers, les gradins, la voile de l'épave, le sable.
     l'eau éteint la lanterne : le radeau passe la grotte à pied sec ; sinon, le fanal du bord la rallume · le contrepoids la descend · la voile est une glissade · au bout, la première vague */
import { lieu } from '../monde/niveau.js';
import { T, doux, entre } from '../film/dessin.js';
import { cadrer, canot as peindreCanot, derriere, devant, fanal, roches, teinte } from './decor.js';
import { BAS, ECUEIL, HAUT, LAGUNE, LARGEUR, MASSIF, PARVIS, PORTE, surLEpave } from '../monde/plan.js';
import { COQUE, EAU, ECHELLES, FANAUX, MAT, RIVAGE, ROUF, VOILE } from './choses.js';

/* phare : le lieu d'où elle vient, où elle peut rentrer ; ici : où elle est, quand on commence plus bas */
export function Descente({ phare = null, feu = 1, ici: depart = null } = {}) {
  const canot = { k: 'canot', x: 644, y: 546, w: 22, h: 60, d: 0.5, mat: 'bois', anneaux: [[0, -30]] },
    radeau = { k: 'caisse', x: 480, y: 656, w: 56, h: 13, d: 0.26 },
    poids = { k: 'caisse', x: MAT.b, y: 1515, w: 20, h: 20, d: 0.42, mat: 'bois' },
    crochet = { k: 'crochet', x: MAT.a, y: 1513, w: 5, h: 6, d: 1.8, mat: 'fer', anneaux: [[0, -3]] };
  const sc = {
    nom: 'La descente',
    L: LARGEUR,
    haut: HAUT,
    bas: BAS,
    lampe: [PARVIS.x0 + 60, PARVIS.y - 6],
    allure: 1,
    rocs: [MASSIF, ECUEIL, surLEpave(VOILE), surLEpave(COQUE), surLEpave(ROUF)],
    zones: [
      [300, 376, 'algue', 598, 1082],
      [376, 620, 'algue', 700, 1050],
      [1140, 1345, 'algue', 1590, 1740],
    ],
    eaux: EAU,
    echelles: ECHELLES,
    torches: FANAUX,
    gardeLampe: 1, // sans elle, il n'y a pas de jeu : elle ne la pose pas
    objets: [canot, poids, radeau, crochet],
    poulies: [
      [MAT.a + 7, MAT.y, 7],
      [MAT.b - 7, MAT.y, 7],
    ],
    cordes: [
      {
        pts: [
          [637, 396],
          [644, 516],
        ],
        de: [637, 396],
        /* le canot n'est plus tenu que par un vieux nœud : secoué, il tombe */
        a: { o: 0, u: 0, v: -30, tient: 1.6 },
      },
      {
        pts: [
          [441, 646],
          [452, 662],
        ],
        de: [441, 646],
        a: { o: 2, u: -28, v: 0 },
      },
      {
        pts: [
          [MAT.a, crochet.y - 4],
          [MAT.a, MAT.y],
          [MAT.a + 7, MAT.y - 7],
          [MAT.b - 7, MAT.y - 7],
          [MAT.b, MAT.y],
          [MAT.b, poids.y - 10],
        ],
        de: { o: 3, u: 0, v: -3 },
        a: { o: 1 },
      },
    ],
  };
  /* ce que le niveau retient */
  const e = { porte: 0, large: 0, vague: 0, carte: 0 };
  const ici = f => (g, r, m, P) => {
    const avant = T.g;
    T.g = g;
    f(e, r, m, P);
    T.g = avant;
  };
  sc.decor = { derriere: ici(derriere), roches: ici(roches), devant: ici(devant), cadrer: cadrer(e) };
  const N = lieu(sc, ...(depart || [PORTE.x, PARVIS.y])),
    { m, P } = N;
  N.e = e;
  sc.decor.teinte = teinte(m);
  m.corps.find(b => b.k === 'canot').dessin = (g, b) => peindreCanot(g, b, m.lampe);
  P.cire = 1;
  N.lanterne(feu);
  P.prendreLampe();
  m.torches.forEach(t => (t.dessin = fanal(t)));
  /* ── ce qui se passe tout seul ── */
  const l = m.lampe,
    /* la clarté que la vague prend à la lanterne ; et ce que la mer en soulève, tout autour : [x, y, force] */
    clarte = { x: 0, y: 0, R: 1, F: 0, r0: 0, lampe: 1, feu: 1, lum: 0 },
    appel = [0, 0, 0],
    grande = { x: 0, y: 0, l: 96, H: 88, sens: -1, k: 0, t: 0, mince: 1.6, corps: '#10485f' };
  m.ennemis = [{ dessine: () => grande.k > 0.01 && dresserVague(grande) }];
  N.occupe = () => e.vague > 0 || rentre > 0;
  /* la porte du phare : elle peut toujours rentrer */
  let rentre = 0;
  m.usages.push({
    nom: 'rentrer',
    x: PORTE.x,
    y: PARVIS.y - 18,
    r: 11,
    duree: 0.8,
    quand: () => !!phare && !rentre,
    fais() {
      m.sons.push(['choc', 0.4, 'fer']);
      rentre = 0.001;
    },
  });
  N.arrive = feu => {
    P.poser(PORTE.x, PARVIS.y, 0, 0);
    N.lanterne(feu);
  };
  /* la première fois qu'elle sort, on recule jusqu'à tout voir : d'où elle part, et jusqu'où il faut descendre. Dès qu'elle marche, on revient. */
  let sortie = depart ? 6 : 0;
  N.vivre = dt => {
    if (sortie < 6) {
      sortie += dt;
      if (sortie > 1.6 && Math.abs(P.vx) > 20) sortie = 6;
      e.carte = sortie > 0.7 && sortie < 5 ? 1 : 0;
    }
    if (rentre && (rentre += dt) > 0.5) {
      rentre = 0;
      N.passe = 'phare';
    }
    /* sonnée, elle l'avait lâchée : elle se relève avec */
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    if (e.vague) return vague((e.vague += dt));
    if (P.x > RIVAGE && P.lampe && l.feu && P.sol && P.mode === 'libre' && Math.abs(P.vx) < 20) {
      e.vague = dt;
      m.appels.push(appel);
      m.fanaux.push(clarte);
      m.sons.push('vague');
    }
  };
  /* la mer se gonfle au large, une vague s'y dresse, vient vers elle, plus haute qu'elle, et se penche sur la flamme. Elle ne tombe pas. Puis on recule, et on voit d'où elle vient. */
  function vague(t) {
    const monte = doux(t, 1.6, 8),
      vient = doux(t, 0.8, 9.5);
    Object.assign(grande, { x: P.x + entre(210, 104, vient) + Math.sin(t * 0.7) * 4, y: LAGUNE + 13, k: monte, t });
    Object.assign(appel, [grande.x + 50, LAGUNE + 20, 0.22 * doux(t, 0.3, 5)]);
    clarte.x = grande.x - 40 * monte;
    clarte.y = LAGUNE - 60 * monte;
    e.large = 215;
    if (t > 13) e.carte = 1;
    if (t > 20) N.fini = 1;
  }
  N.poser();
  return N;
}
