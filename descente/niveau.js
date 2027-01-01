/* ═════════════ NIVEAU 2 · LA DESCENTE ═════════════
   De la porte du phare au fond de la mer, sans une coupure : l'escalier, l'échelle d'amarrage et le canot pendu, la grotte, le toboggan, le mât en travers, l'épaule, la voile de l'épave ; puis la lagune, le sable, les algues, le chenal.
   L'eau éteint, le feu rallume : tout le reste en découle.
     le radeau passe la grotte à pied sec ; sinon, le fanal du bord la rallume · le contrepoids la descend · la voile est une glissade
     la lagune éteint, le fanal du premier rocher rallume · les vagues viennent à la lumière ; dans la mare, elles redeviennent de l'eau
     le récif est trop haut : l'algue géante se dresse vers la lanterne, et porte Doriane tant qu'elle brûle
     le chenal est trop bas pour qu'on en sorte en face. Là-bas, quatre vagues tournent sous un fanal qu'elles n'atteignent pas : la corde dénouée, il descend, elles l'éteignent ; il ne reste que sa lanterne, elles y vont, tombent dans le chenal, et il monte. */
import { MARCHES } from '../film/phare.js';
import { lieu } from '../monde/niveau.js';
import { dansLeCadre } from '../monde/paysage.js';
import { ECHELLE, FEUX } from '../remontee/choses.js';
import { Remontee } from '../remontee/niveau.js';
import { Algue } from './algue.js';
import { canot, peindre as peindreCanot, rouler } from './canot.js';
import { cadrer, derriere, devant, fanal, fanalPendu, roches, teinte } from './decor.js';
import { BAS, BORD, ECUEIL, HAUT, LARGEUR, MASSIF, PARVIS, PORTE, solDuFond, surLEpave } from '../monde/plan.js';
import { BOUT, COQUE, DRISSE, EAU, ECHELLES, FANAUX, GEANTE, MAT, REPERES, ROUF, VAGUES, VOILE } from './choses.js';

/* phare : le lieu d'où elle vient, où elle peut rentrer ; ici : où elle est, quand on commence plus bas */
export function Descente({ phare = null, feu = 1, ici: depart = null } = {}) {
  const radeau = { k: 'caisse', x: 480, y: 656, w: 56, h: 13, d: 0.26 },
    poids = { k: 'caisse', x: MAT.b, y: 1515, w: 20, h: 20, d: 0.42, mat: 'bois' },
    crochet = { k: 'crochet', x: MAT.a, y: 1513, w: 5, h: 6, d: 1.8, mat: 'fer', anneaux: [[0, -3]] },
    hisse = { k: 'crochet', x: DRISSE.x + DRISSE.r, y: DRISSE.fanal, w: 7, h: 13, d: 1.8, mat: 'fer', anneaux: [[0, -7]] };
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
    escaliers: [[PARVIS.x1, PARVIS.y, BORD[0], BORD[1], MARCHES]],
    echelles: [...ECHELLES, ECHELLE],
    torches: [...FANAUX, ...FEUX],
    gardeLampe: 1, // sans elle, il n'y a pas de jeu : elle ne la pose pas
    objets: [canot(644, 546), poids, radeau, crochet, hisse],
    poulies: [
      [MAT.a + 7, MAT.y, 7],
      [MAT.b - 7, MAT.y, 7],
      [DRISSE.x, DRISSE.haut, DRISSE.r],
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
      {
        pts: [
          [DRISSE.pieu, DRISSE.noeud],
          [DRISSE.x - 2, DRISSE.haut - DRISSE.r],
          [DRISSE.x + DRISSE.r, DRISSE.haut],
          [DRISSE.x + DRISSE.r, DRISSE.fanal - 7],
        ],
        de: [DRISSE.pieu, DRISSE.noeud],
        fil: 1,
        a: { o: 4, u: 0, v: -7 },
      },
    ],
  };
  /* ce que le niveau retient */
  const e = { porte: 0, carte: 0, bout: 0 };
  const ici = f => (g, r, m, P) => dansLeCadre(g, r, () => f(e, r, m, P));
  sc.decor = { derriere: ici(derriere), roches: ici(roches), devant: ici(devant), cadrer: cadrer(e) };
  const N = lieu(sc, ...(depart || [PORTE.x, PARVIS.y])),
    { m, P } = N;
  N.e = e;
  sc.decor.teinte = teinte(m, (x, y) => e.suite.maree.clarte(x, y));
  const barque = m.corps.find(b => b.k === 'canot');
  barque.dessin = peindreCanot(m.lampe);
  P.cire = 1;
  N.lanterne(feu);
  P.prendreLampe();
  m.torches.forEach(t => (t.dessin = fanal(t)));
  /* ── le fanal hissé ── il va où va son corps ; larguée, la drisse file et il descend */
  const drisse = m.cordes.at(-1),
    pendu = m.corps.find(b => b === drisse.att.at(-1).b),
    feuDuMat = { x: pendu.x, y: pendu.y, feu: 1, b: pendu, u: 0, v: 0 };
  feuDuMat.dessin = fanalPendu(feuDuMat);
  pendu.dessin = () => {};
  m.torches.push(feuDuMat);
  m.usages.push({
    nom: 'larguer la drisse',
    signe: 'corde',
    x: DRISSE.pieu,
    y: DRISSE.noeud,
    r: 15,
    duree: 0.7,
    geste: 'noue',
    quand: () => !!drisse.att[0],
    fais() {
      drisse.att[0] = null;
      drisse.dort = 0;
      pendu.B.setAwake(true);
      m.sons.push('noue');
    },
  });
  const geante = (e.geante = Algue(m, { ...GEANTE, sol: solDuFond }));
  m.ennemis = VAGUES.map(o => Ondee(m, P, o));
  /* après le dernier fanal : le corail, la falaise, le port */
  const suite = (e.suite = Remontee(N));
  /* ── ce qui se passe tout seul ── */
  const l = m.lampe;
  N.occupe = () => suite.occupe() || rentre > 0;
  /* la porte du phare : elle peut toujours rentrer */
  let rentre = 0;
  m.usages.push({
    nom: 'rentrer',
    signe: 'porte',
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
  /* recommencer : au dernier repère qu'elle a passé, la lanterne allumée, et tout ce qui suit comme au premier jour */
  let repere = depart || [PORTE.x, PARVIS.y],
    passe = -1;
  N.recommencer = () => Descente({ phare, ici: repere });
  const reperer = () =>
    REPERES.forEach(([, x, y], i) => {
      if (i > passe && Math.abs(P.x - x) < 46 && Math.abs(P.y - y) < 40) [passe, repere] = [i, [x, y]];
    });
  N.vivre = dt => {
    if (P.sol && P.mode === 'libre') reperer();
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
    for (const q of m.ennemis) q.pas();
    rouler(m, barque, dt);
    geante.pas(dt);
    suite.pas(dt);
    /* le feu repris au dernier fanal, on recule, et on voit d'où elle vient. Dès qu'elle marche, on revient. */
    if (e.bout < 9) {
      if (e.bout) e.bout += dt;
      else if (Math.abs(P.x - BOUT) < 30 && P.lampe && l.feu && P.sol && P.mode === 'libre' && !P.geste) e.bout = dt;
      if (e.bout > 2.4 && Math.abs(P.vx) > 20) e.bout = 9;
      e.carte = e.bout > 1.2 && e.bout < 8 ? 1 : 0;
    }
    /* et tout au bout, on voit le voyage entier */
    if (suite.e.fin) e.carte = suite.e.fin > 1.2 ? 1 : 0;
  };
  N.poser();
  return N;
}
