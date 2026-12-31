/* ═════════════ LE CIMETIÈRE DES BATEAUX ═════════════
   Elle a passé la falaise. Devant elle, des épaves, jusqu'à l'horizon ; et le premier navire, ouvert, qu'il faut traverser. Où sont les choses, et ce qu'on y fait : plan.js. */
import { K } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { Voile } from '../voile/niveau.js';
import { Decor } from './decor.js';
import {
  AVANCEE,
  CABLE,
  CAISSES,
  CALE,
  CLOISON,
  DUNE,
  EAU,
  FIL,
  FOND,
  HAUT,
  LAISSEES,
  LARGE,
  PALIER,
  PILE,
  PLAINE,
  POUPE,
  PROUE,
  PUITS,
  RADEAU,
  SEUIL,
  TROU,
  fond,
  gaillard,
  pont,
  suite,
} from './plan.js';

const px = u => (u - LARGE[0]) * K,
  py = v => -v * K,
  ici = ([u, v]) => [px(u), py(v)],
  points = L => L.flatMap(ici);
/* des planches à claire-voie au-dessus du puits : la lumière passe. Il en manque au bout, là où descend le fil */
const TRAVEE = 1.3,
  TRAVEES = 3;
/* un treuil sur un pont : l'axe, et où elle se met pour tourner */
const treuil = (u, sol) => ({ x: px(u), y: py(sol(u)) - 17.4, mx: px(u) - 9.4, my: py(sol(u - 0.4)), cote: 1 });
/* depart : d'où elle repart. 'pont', à la poupe · 'puits', sortie de la cale */
const DEPARTS = { pont: [15.6, pont(15.6)], puits: [36.4, pont(36.4)] };
export function Epaves({ depart = null } = {}) {
  const debut = DEPARTS[depart] || [-9, 9.55],
    N = lieu(
      {
        nom: 'Le cimetière des bateaux',
        L: px(LARGE[1]),
        haut: py(HAUT),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [
          points([
            ...DUNE,
            ...suite(pont, 14.6, CALE.de, 1),
            ...suite(fond, CALE.de, CALE.a, 1),
            ...suite(pont, CALE.a, PUITS.de, 1),
            ...suite(fond, PUITS.de, RADEAU.a, 1),
            [RADEAU.a, SEUIL.v],
            [SEUIL.a, SEUIL.v],
            [SEUIL.a, PALIER.v],
            [PALIER.a, PALIER.v],
            [51.2, 6],
            [51.9, 8.4],
            [TROU.a, gaillard(TROU.a) - 0.3],
            ...suite(gaillard, TROU.a, PROUE, 1),
            [PROUE - 0.1, 7.6],
            [51.7, 3],
            ...PLAINE.slice(1),
            [LARGE[1], FOND],
            [LARGE[0], FOND],
          ]),
          points([...suite(pont, PILE.de, PILE.a, 1), [PILE.a, PILE.bas], [PILE.de, PILE.bas]]),
          points([
            ...suite(gaillard, AVANCEE, CLOISON.a, 1),
            [CLOISON.a, CLOISON.bas],
            [CLOISON.de, CLOISON.bas],
            [CLOISON.de, gaillard(CLOISON.de) - 0.3],
            [AVANCEE, gaillard(AVANCEE) - 0.3],
          ]),
        ],
        eaux: [
          [px(CALE.de), py(EAU.cale), px(CALE.a), py(0.5), 1],
          [px(PUITS.de), py(EAU.puits), px(SEUIL.a), py(0.8), 1],
        ],
        /* de partout, on peut remonter */
        echelles: [
          { x: px(CALE.de) + 6, y0: py(pont(CALE.de)), y1: py(fond(CALE.de)), s: -1 },
          { x: px(PILE.de) - 6, y0: py(pont(PILE.de)), y1: py(fond(PILE.de)), s: 1 },
          { x: px(PILE.a) + 6, y0: py(pont(PILE.a)), y1: py(fond(PILE.a)), s: -1 },
          { x: px(CLOISON.a) + 6, y0: py(gaillard(CLOISON.a)), y1: py(SEUIL.v), s: -1 },
          { x: px(PROUE) + 6, y0: py(gaillard(PROUE)), y1: py(1.3), s: -1 },
        ],
        objets: [
          ...CAISSES.map(({ u, cote, d, mu }, i) => ({
            ...{ k: 'caisse', x: px(u), y: i ? py(EAU.cale) - 6 : py(fond(u)) - cote / 2 },
            ...{ w: cote, h: cote, d, mu },
          })),
          {
            ...{ k: 'caisse', x: px((RADEAU.de + RADEAU.a) / 2) + 3, y: py(EAU.puits) - 2.2 },
            ...{ w: 1.6 * K, h: 10, d: 0.26, mu: 0.6, rails: 1 },
          },
          ...Array.from({ length: TRAVEES }, (_, i) => PUITS.de + TRAVEE * (i + 0.5)).map(u => ({
            ...{ k: 'poutre', x: px(u), y: py(pont(u)) + 3, w: TRAVEE * K + 1, h: 6, fixe: 1, clair: 1, dessin: () => {} },
          })),
        ],
        cables: [
          {
            ...{ de: ici(CABLE.de), a: ici(CABLE.a), fleche: CABLE.fleche * K, pend: CABLE.pend * K },
            ...{ bornes: CABLE.va.map(px), treuil: treuil(CABLE.treuil, pont) },
          },
        ],
        fils: [
          {
            ...{ x: px(FIL.u), y: py(FIL.v), noeud: py(FIL.noeud), haut: py(FIL.haut), bas: py(FIL.bas) },
            treuil: treuil(FIL.treuil, gaillard),
          },
        ],
        vantaux: [
          {
            ...{ x: px((CLOISON.de + CLOISON.a) / 2), y0: py(CLOISON.bas), y1: py(SEUIL.v) },
            ...{ barreaux: 1, flotteur: CAISSES.length, palan: 1.6, mou: 4 },
          },
        ],
        zones: [[px(POUPE), px(PROUE), 'bois']],
        torches: LAISSEES.map(ici),
      },
      px(debut[0]),
      py(debut[1]) - 0.3,
    ),
    { m, P } = N;
  /* scene : 'loin', on voit tout · 'jeu' · 'adieu', elle est à la proue */
  const e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, fin: 0, carte: 0 });
  N.caisses = m.corps.filter(b => b.k === 'caisse' && !b.rails);
  N.radeau = m.corps.find(b => b.rails);
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { px, py });
  N.lanterne(1);
  P.prendreLampe();

  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  N.vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    /* une chute la lui fait lâcher : elle la reprend en se relevant. Pendue à un crochet, elle y reste */
    if (!P.lampe && !m.lampe.croc && P.mode === 'releve') P.prendreLampe();
    if (e.scene === 'loin' && e.depuis > 5.4) scene('jeu');
    if (e.scene === 'jeu' && P.lampe && P.sol && P.y < py(9) && P.x > px(TROU.a + 0.7)) scene('adieu');
    if (e.scene === 'adieu') {
      e.fin += dt;
      e.carte = e.fin > 1.4 ? 1 : 0;
      if (e.fin > 9) N.passe = () => Voile();
    }
  };
  /* elle arrive au bord, et regarde ; à la fin, elle va jusqu'à la proue */
  N.occupe = () => {
    if (e.scene === 'loin') return e.depuis < 3.4 && P.x < px(-2.4) ? { r: 1 } : {};
    if (e.scene === 'adieu') return P.x < px(PROUE - 0.9) ? { r: 1 } : {};
    return 0;
  };
  N.essai = 1;
  if (depart) N.poser(40);
  return N;
}
