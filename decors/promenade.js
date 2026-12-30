/* ═════════════ UNE PROMENADE ═════════════
   Un décor où l'on marche, la lanterne à la main, pour voir s'il fait envie. Pas d'énigme, pas de fin : on va, on vient, on recule (C).
   x : où il est sur la carte, en mètres ; large : sa longueur ; choses : ce qui s'y trouve, une à une ou par paquets ;
   sol(x) : la hauteur du sol sous ses pieds, sans quoi c'est le sable ; coupes : là où il s'arrête net ; echelles : [x, haut, bas] ;
   plaine : le sable ne commence qu'à cette distance, derrière la ville ; mur : elle marche devant un mur, qui reçoit la lumière ;
   fond : la rue de derrière { z, sol, de, a, passages } (monde/plans.js, passages.js) ; choses est alors une fonction de ces deux plans ;
   assise : de combien elle est sous le milieu de l'image ; vh : la hauteur du cadre, devant et derrière */
import { T, borne, entre, halo, lumiere } from '../film/dessin.js';
import { teinte } from '../descente/decor.js';
import { GIRON, MARCHES, PIED } from './passages.js';
import { rayonner } from '../monde/clarte.js';
import { lieu } from '../monde/niveau.js';
import { camera, carteDeLaLanterne, dansLImage, dansLeCadre, horizon, solDevant } from '../monde/paysage.js';
import { K, PLAN, enX, enY, relief } from '../monde/plan.js';
import { Plans } from '../monde/plans.js';
import { viser } from '../monde/vue.js';

const BORD = 14; // ce qu'on voit du lieu au-delà de ses deux bouts
export const promenade = ({
  nom,
  mot,
  x: x0,
  large,
  sol,
  coupes = [],
  echelles = [],
  choses,
  fond = null,
  vh = [236],
  depart = 3,
  plaine = 0,
  mur = 0,
  assise = 0.2,
}) => ({
  nom,
  mot,
  endroit: `${x0} ${large}`,
  /* là où elle était, et dans quelle rue, si l'on vient d'une autre version du même endroit */
  monter({ ou = depart, derriere = 0 } = {}) {
    const haut = sol || (x => relief(x, PLAN)),
      enPoints = (f, a, b, pas, dx = 0) => {
        const X = coupes.flatMap(x => [x - 1e-3, x + 1e-3]).filter(x => x > a && x < b);
        for (let x = a; x < b; x += pas) X.push(x);
        X.push(b);
        return X.sort((u, v) => u - v).flatMap(x => [enX(x) + dx, enY(-f(x))]);
      },
      p = enPoints(haut, x0 - BORD, x0 + large + BORD, sol ? 0.25 : 1),
      bas = Math.max(...p.filter((_, i) => i % 2)) + 60,
      cime = enY(-haut(x0) - 20),
      /* un bloc de terre sous ce sol, et un mur à chaque bout */
      bande = (q, a, b) => [
        [...q, q.at(-2), bas, q[0], bas],
        [q[0] - 40, bas, q[0] - 40, cime, a, cime, a, bas],
        [b, bas, b, cime, q.at(-2) + 40, cime, q.at(-2) + 40, bas],
      ],
      /* la rue de derrière, à l'écart, à gauche de tout ce qu'on peut voir */
      dx = fond ? -(large + 2 * BORD + 24) * K : 0,
      rocs = bande(p, enX(x0) - 8, enX(x0 + large) + 8);
    if (fond) rocs.push(...bande(enPoints(fond.sol, fond.de - 2, fond.a + 2, 0.25, dx), enX(fond.de) + dx, enX(fond.a) + dx));
    const milieu = enX(x0 + large / 2),
      sc = {
        nom,
        L: enX(x0 + large + BORD),
        gauche: enX(x0 - BORD - 4) + dx,
        haut: cime,
        bas,
        allure: 1,
        lampe: [enX(x0 + ou), enY(-haut(x0 + ou)) - 6],
        gardeLampe: 1,
        rocs,
        echelles: echelles.map(([x, h, b, s]) => ({ x: enX(x), y0: enY(-h), y1: enY(-b), s })),
      },
      N = lieu(sc, enX(x0 + ou), enY(-haut(x0 + ou)) - 1),
      { m, P } = N;
    P.cire = 1;
    m.vent0 = 0;
    N.lanterne(1);
    P.prendreLampe();
    const plans =
      fond &&
      Plans(N, {
        rues: [
          { z: PLAN, dx: 0 },
          { z: fond.z, dx },
        ],
        passages: fond.passages.map(([de, a]) => ({ rue: 0, de, a, sols: [haut, fond.sol], marches: [PIED, MARCHES, GIRON] })),
      });
    if (derriere) plans.poser(x0 + ou, 1, fond.sol(x0 + ou));
    const L = (fond ? choses({ coulisse: plans.coulisse(), ecart: plans.ecart }) : choses).flat(),
      pres = L.filter(q => q.z <= PLAN).sort((a, b) => b.z - a.z),
      loin = L.filter(q => q.z > PLAN),
      vu = () => plans?.vu() || { x: P.x, y: P.y, z: PLAN, k: 0, avance: P.f },
      peinte = r => q => ({ z: q.z, dessin: oe => q.dessin(oe, m.lampe, m.t, r) });
    /* la lanterne fait une île de lumière sur le sol */
    const clarteAuSol = r => {
      const l = m.lampe;
      if (l.lum < 0.02) return;
      dansLImage(r, () => {
        const oe = camera(r),
          x = (l.x - enX(0)) / K,
          y = haut(x),
          s = oe.S(PLAN);
        lumiere(() => halo('#c9743a', oe.X(x, PLAN), oe.Y(y, PLAN), s * 3.4, 0.42 * l.lum, 7, borne((oe.y - y) / 5, 0.12, 0.5)));
      });
    };
    const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
    sc.decor = {
      derriere: ici(r => {
        T.nuit = 0;
        horizon(r, m.t, [...loin, ...(plans ? [plans.figure(r)] : [])].map(peinte(r)), plaine, { lampe: m.lampe });
        if (!plaine) solDevant(r, m.t, { lampe: m.lampe });
        /* derrière, sa lanterne éclaire ce qui est près d'elle : c'est sa figure qui s'en charge */
        if (plans?.derriere) return;
        mur ? rayonner(m.lampe, m.t, 0.8) : clarteAuSol(r);
      }),
      roches: ici(r => {
        if (r.vh > 700) carteDeLaLanterne(r, m.lampe);
      }),
      ailleurs: () => !!plans?.derriere,
      devant: ici(r => {
        dansLImage(r, () => pres.forEach(q => q.dessin(camera(r), m.lampe, m.t, r)));
        if (plans?.derriere) return;
        const l = m.lampe;
        if (l.lum > 0.02) lumiere(() => halo('#ffb454', l.x, l.y, 44, 0.24 * l.lum, 5));
        plans?.signe();
      }),
      teinte: teinte(m),
      cadrer(r, P, m, k) {
        const { x, y, z, k: q, avance } = vu(),
          h = entre(vh[0], vh[1] ?? vh[0], q),
          w = (h * r.vw0) / r.vh0;
        viser(r, k, {
          x: x + avance * w * 0.08,
          y: y - h * assise - 14,
          vh: h,
          plan: z,
          tout: { x: milieu, y: y - 250, vh: 760 },
        });
      },
    };
    N.essai = 1;
    N.e = {};
    N.ou = () => ({ ou: borne((vu().x - enX(x0)) / K, 0, large), derriere: plans?.derriere ? 1 : 0 });
    N.poser();
    return N;
  },
});
