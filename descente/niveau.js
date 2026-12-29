/* ═════════════ NIVEAU 2 · LA DESCENTE ═════════════
   De la porte du phare au fond de la mer, sans une coupure : l'escalier, l'échelle d'amarrage et le canot pendu, la grotte, le toboggan, le mât en travers, les gradins, la voile de l'épave, le sable.
     l'eau éteint la lanterne : le radeau passe la grotte à pied sec ; sinon, le fanal du bord la rallume · le contrepoids la descend · la voile est une glissade · au bout, la première vague */
import { lieu } from '../monde/niveau.js';
import { T, doux, entre } from '../film/dessin.js';
import { cadrer, canot as peindreCanot, derriere, devant, fanal, roches, teinte } from './decor.js';
import { BAS, ECUEIL, HAUT, LAGUNE, LARGEUR, MASSIF, PARVIS, PORTE, surLEpave } from '../monde/plan.js';
import { COQUE, EAU, ECHELLES, FANAUX, MAT, RIVAGE, ROUF, VOILE } from './choses.js';

/* phare : le lieu d'où elle vient, pour le montrer ouvert quand on regarde de loin ; ici : où elle est, quand on commence plus bas */
export function Descente({ phare = null, feu = 1, ici: depart = null } = {}) {
  const canot = { k: 'canot', x: 610, y: 542, w: 22, h: 60, d: 0.5, mat: 'bois', anneaux: [[0, -30]] },
    radeau = { k: 'caisse', x: 480, y: 656, w: 56, h: 13, d: 0.26 },
    poids = { k: 'caisse', x: MAT.b, y: 1514, w: 20, h: 20, d: 0.42, mat: 'bois' },
    crochet = { k: 'crochet', x: MAT.a, y: 1482, w: 5, h: 6, d: 1.8, mat: 'fer', anneaux: [[0, -3]] };
  const sc = {
    nom: 'La descente',
    L: LARGEUR,
    haut: HAUT,
    bas: BAS,
    lampe: [PARVIS.x0 + 60, PARVIS.y - 6],
    allure: 1,
    rocs: [MASSIF, ECUEIL, surLEpave(VOILE), surLEpave(COQUE), surLEpave(ROUF)],
    zones: [
      [300, 376, 'algue', 598, 1116],
      [376, 716, 'algue', 700, 1116],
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
          [602, 392],
          [610, 512],
        ],
        de: [602, 392],
        a: { o: 0, u: 0, v: -30 },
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
          [MAT.a, 1478],
          [MAT.a, MAT.y],
          [MAT.a + 7, MAT.y - 7],
          [MAT.b - 7, MAT.y - 7],
          [MAT.b, MAT.y],
          [MAT.b, 1504],
        ],
        de: { o: 3, u: 0, v: -3 },
        a: { o: 1 },
      },
    ],
  };
  /* ce que le niveau retient */
  const e = { porte: 0, large: 0, vague: 0, carte: 0, phare };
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
    /* l'endroit où l'eau se dresse, quand la mer répond : [x, y, force] ; et la clarté qu'elle a prise à la lanterne */
    appel = [0, 0, 0],
    clarte = { x: 0, y: 0, R: 1, F: 0, r0: 0, lampe: 1, feu: 1, lum: 0 };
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
  /* l'eau se gonfle devant elle, se dresse, plus haute qu'elle, et se penche vers la flamme. Elle ne tombe pas. Puis on recule, et on voit d'où elle vient. */
  function vague(t) {
    const monte = doux(t, 0.6, 6.5),
      salue = doux(t, 6.5, 9.5);
    appel[0] = P.x + entre(104, 70, salue) + Math.sin(t * 0.9) * 3 * monte;
    appel[1] = LAGUNE + 20;
    appel[2] = monte * (1 + 0.03 * Math.sin(t * 2.1));
    clarte.x = appel[0] - 10;
    clarte.y = (m.niveau(clarte.x, LAGUNE + 14, 2) ?? LAGUNE) - 9;
    e.large = 215;
    if (t > 12) e.carte = 1;
    if (t > 19) N.fini = 1;
  }
  N.poser();
  return N;
}
