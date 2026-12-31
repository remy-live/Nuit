/* ═════════════ LA LUNE ET LA VOILE ═════════════
   Elle monte à bord du second navire par son échelle de corde. Où sont les choses, et ce qu'on y fait : plan.js. */
import { suite } from '../epaves/plan.js';
import { Miroir } from '../miroir/niveau.js';
import { doux } from '../film/dessin.js';
import { lieu } from '../monde/niveau.js';
import { K } from '../monde/plan.js';
import { Decor } from './decor.js';
import {
  BASSIN,
  CLOISON,
  DUNE,
  EAU,
  FOND,
  HAUT,
  LAISSEE,
  LARGE,
  LUNE,
  MAT,
  PLAINE,
  POUPE,
  PROUE,
  PUITS,
  RADEAUX,
  RIVE,
  RUPTURE,
  VOILE,
  arriere,
  fond,
  gaillard,
  pont,
} from './plan.js';

const px = u => (u - LARGE[0]) * K,
  py = v => -v * K,
  points = L => L.flatMap(([u, v]) => [px(u), py(v)]);
/* depart : 'bord', quand elle est déjà sur le pont */
export function Voile({ depart = null } = {}) {
  const debut = depart ? [15, pont(15)] : [-9, 1.05],
    N = lieu(
      {
        nom: 'La lune et la voile',
        L: px(LARGE[1]),
        haut: py(HAUT),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [
          points([
            ...PLAINE,
            [8.4, 3],
            [6.2, 7.4],
            ...suite(gaillard, PROUE, RUPTURE, 2),
            ...suite(pont, RUPTURE, BASSIN.de, 2),
            [BASSIN.de, fond(BASSIN.de)],
            [PUITS.a, fond(PUITS.a)],
            ...suite(arriere, PUITS.a, DUNE[0][0], 1.6),
            ...DUNE,
            [LARGE[1], FOND],
            [LARGE[0], FOND],
          ]),
          points([
            [CLOISON.de, CLOISON.haut],
            [CLOISON.a, CLOISON.haut],
            [CLOISON.a, CLOISON.bas],
            [CLOISON.de, CLOISON.bas],
          ]),
        ],
        eaux: [[px(BASSIN.de), py(EAU), px(PUITS.a), py(0.8), 1]],
        clair: { lune: points([LUNE.ou]), force: LUNE.force, montre: LUNE.montre.map(py) },
        voiles: [
          {
            ...{ x: px(VOILE.u), haut: py(VOILE.haut), bas: py(VOILE.bas), course: VOILE.course * K },
            ...{ demi: 48, poulie: [px(MAT.u), py(MAT.haut - 0.5)] },
            treuil: {
              x: px(VOILE.treuil),
              y: py(pont(VOILE.treuil)) - 17.4,
              mx: px(VOILE.treuil) - 9.4,
              my: py(pont(17.3)),
              cote: 1,
            },
          },
        ],
        echelles: [
          { x: px(PROUE) - 6, y0: py(gaillard(PROUE)), y1: py(1.05), s: 1 },
          { x: px(RUPTURE) + 6, y0: py(gaillard(RUPTURE)), y1: py(pont(RUPTURE)), s: -1 },
          { x: px(BASSIN.de) + 6, y0: py(pont(BASSIN.de)), y1: py(fond(BASSIN.de)), s: -1 },
          { x: px(CLOISON.a) + 6, y0: py(CLOISON.haut), y1: py(fond(CLOISON.a)), s: -1 },
        ],
        objets: RADEAUX.map(u => ({
          ...{ k: 'caisse', x: px(u), y: py(EAU) - 3, w: 2 * K, h: 10, d: 0.26, mu: 0.6, rails: 1 },
        })),
        torches: [[px(LAISSEE[0]), py(LAISSEE[1])]],
        zones: [[px(PROUE), px(POUPE), 'bois']],
      },
      px(debut[0]),
      py(debut[1]) - 0.3,
    ),
    { m, P } = N;
  /* scene : 'loin', on voit tout · 'jeu' · 'adieu', elle descend la dune, et devant elle il y a de l'eau */
  const e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, fin: 0, carte: 0, nuage: 1 });
  N.radeaux = m.corps.filter(b => b.rails);
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { px, py });
  N.lanterne(1);
  P.prendreLampe();

  /* un nuage cache la lune jusqu'à ce qu'elle soit sur le pont. Il s'en va : la clarté tombe, et l'eau s'en va avec elle là où la voile la laisse passer */
  let vent = 0;
  const degager = dt => {
    const { x, y } = N.ou();
    if (vent || (x > RUPTURE + 0.4 && y < 6.6 && P.sol)) vent += dt;
    e.nuage = 1 - doux(vent, 0.6, 9);
    m.clair.k = doux(1 - e.nuage, 0.05, 0.75);
  };
  degager(0);

  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  N.vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    degager(dt);
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    if (e.scene === 'loin' && e.depuis > 5) scene('jeu');
    if (e.scene === 'jeu' && P.sol && P.x > px(RIVE - 6)) scene('adieu');
    if (e.scene === 'adieu') {
      e.fin += dt;
      if (e.fin > 5.5) N.passe = () => Miroir();
    }
  };
  N.occupe = () => {
    if (e.scene === 'loin') return e.depuis < 3 && P.x < px(-4) ? { r: 1 } : {};
    if (e.scene === 'adieu') return P.x < px(RIVE - 0.6) ? { r: 1 } : {};
    return 0;
  };
  N.essai = 1;
  N.poser(depart ? 240 : 40);
  /* pendant que les choses se posaient, le nuage n'a pas bougé */
  vent = 0;
  degager(0);
  return N;
}
