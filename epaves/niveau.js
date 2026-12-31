/* ═════════════ LE CIMETIÈRE DES BATEAUX ═════════════
   Elle a passé la falaise. Devant elle, des épaves, jusqu'à l'horizon.
   Elle marche sur le pont du premier bateau, et la vague la suit dans la cale, sous le caillebotis. Les caisses surfent devant. Une seule, passée sur l'entrepont, suffit pour monter sur le gaillard. */
import { K } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { Decor } from './decor.js';
import {
  BOUT,
  CAISSES,
  CALE,
  DUNE,
  EAU,
  ENTREPONT,
  FOND,
  GAILLARD,
  HAUT,
  LAISSEE,
  LARGE,
  PLAINE,
  PONT,
  POUPE,
  VAGUE,
} from './plan.js';

const px = u => (u - LARGE[0]) * K,
  py = v => -v * K,
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
const TRAVEE = 1.6; // un panneau de caillebotis
/* depart : 'pont', quand elle est déjà sur le bateau */
export function Epaves({ depart = null } = {}) {
  const debut = depart ? [15.6, PONT] : [-9, 9.55],
    n = Math.ceil((BOUT - CALE.de) / TRAVEE),
    pas = (BOUT - CALE.de) / n,
    N = lieu(
      {
        nom: 'Le cimetière des bateaux',
        L: px(LARGE[1]),
        haut: py(HAUT),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        vague: VAGUE,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [
          points([
            ...DUNE,
            ...[CALE.de, PONT, CALE.de, CALE.fond, CALE.a, CALE.fond, CALE.a, ENTREPONT.v, ENTREPONT.a, ENTREPONT.v],
            ...[ENTREPONT.a, GAILLARD.v, GAILLARD.a, GAILLARD.v, GAILLARD.a + 0.5, 6.4, 48.4, 3, ...PLAINE],
            ...[LARGE[1], FOND, LARGE[0], FOND],
          ]),
        ],
        eaux: [[px(CALE.de), py(EAU), px(CALE.a), py(CALE.fond), 1]],
        objets: [
          /* le caillebotis porte ses pas, et ne retient pas la lumière */
          ...Array.from({ length: n }, (_, i) => ({
            k: 'poutre',
            x: px(CALE.de + pas * (i + 0.5)),
            y: py(PONT) + 3,
            w: pas * K + 1,
            h: 6,
            fixe: 1,
            clair: 1,
            dessin: () => {},
          })),
          ...CAISSES.map(([u, w, h, d]) => ({ k: 'caisse', x: px(u), y: py(EAU) - 2, w: w * K, h: h * K, d, mu: 0.3 })),
        ],
        zones: [[px(POUPE), px(GAILLARD.a + 1), 'bois']],
        torches: [LAISSEE.map((v, k) => (k ? py(v) : px(v)))],
      },
      px(debut[0]),
      py(debut[1]) - 0.3,
    ),
    { m, P } = N;
  m.torches[0].feu = 1;
  /* scene : 'loin', on voit tout · 'jeu' · 'adieu', elle est à la proue */
  const e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, fin: 0, carte: 0 });
  N.caisses = m.corps.filter(b => b.k === 'caisse');
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.lampe.R = 110;
  m.sc.decor = Decor(N, { px, py });
  N.lanterne(1);
  P.prendreLampe();

  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  N.vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    if (e.scene === 'loin' && e.depuis > 5.4) scene('jeu');
    if (e.scene === 'jeu' && P.sol && !P.sol.b && P.y < py(GAILLARD.v - 0.4) && P.x > px(ENTREPONT.a + 2)) scene('adieu');
    if (e.scene === 'adieu') {
      e.fin += dt;
      e.carte = e.fin > 1.4 ? 1 : 0;
      if (e.fin > 9) N.fini = 1;
    }
  };
  /* elle arrive au bord, et regarde ; à la fin, elle va jusqu'à la proue */
  N.occupe = () => {
    if (e.scene === 'loin') return e.depuis < 3.4 && P.x < px(-2.4) ? { r: 1 } : {};
    if (e.scene === 'adieu') return P.x < px(GAILLARD.a - 1.3) ? { r: 1 } : {};
    return 0;
  };
  N.essai = 1;
  if (depart) N.poser(40);
  return N;
}
