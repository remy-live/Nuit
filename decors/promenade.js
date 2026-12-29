/* ═════════════ UNE PROMENADE ═════════════
   Un décor où l'on marche, la lanterne à la main, pour voir s'il fait envie. Pas d'énigme, pas de fin : on va, on vient, on recule (C).
   x : où il est sur la carte, en mètres ; large : sa longueur ; sol(x) : la hauteur du sol sous ses pieds, sans quoi c'est le sable ; choses : ce qui s'y trouve ; plaine : le sable ne commence qu'à cette distance, derrière la ville ; mur : elle marche devant un mur, qui reçoit la lumière ; assise : de combien elle est sous le milieu de l'image ; vh : la hauteur du cadre */
import { T, borne, halo, lumiere } from '../film/dessin.js';
import { teinte } from '../descente/decor.js';
import { rayonner } from '../monde/clarte.js';
import { lieu } from '../monde/niveau.js';
import { camera, carteDeLaLanterne, dansLImage, horizon, solDevant } from '../monde/paysage.js';
import { K, PLAN, enX, enY, relief } from '../monde/plan.js';
import { viser } from '../monde/vue.js';

export const promenade = ({ nom, mot, x: x0, large, sol, choses, vh = 236, depart = 3, plaine = 0, mur = 0, assise = 0.2 }) => ({
  nom,
  mot,
  endroit: `${x0} ${large}`,
  /* ou : là où elle était, si l'on vient d'une autre version du même endroit */
  monter(ou = depart) {
    const haut = sol || (x => relief(x, PLAN)),
      p = [],
      pas = sol ? 0.25 : 1;
    for (let x = -14; x <= large + 14; x += pas) p.push(enX(x0 + x), enY(-haut(x0 + x)));
    const bas = Math.max(...p.filter((_, i) => i % 2)) + 300,
      milieu = enX(x0 + large / 2),
      sc = {
        L: enX(x0 + large + 12),
        haut: enY(-haut(x0) + 14),
        bas,
        allure: 1,
        lampe: [enX(x0 + ou), enY(-haut(x0 + ou)) - 6],
        gardeLampe: 1,
        rocs: [
          [...p, p.at(-2), bas, p[0], bas],
          [p[0] - 40, bas, p[0] - 40, bas - 1200, enX(x0) - 8, bas - 1200, enX(x0) - 8, bas],
          [enX(x0 + large) + 8, bas, enX(x0 + large) + 8, bas - 1200, p.at(-2) + 40, bas - 1200, p.at(-2) + 40, bas],
        ],
      },
      N = lieu(sc, enX(x0 + ou), enY(-haut(x0 + ou)) - 1),
      { m, P } = N,
      L = choses.slice().sort((a, b) => b.z - a.z),
      [loin, pres] = [L.filter(q => q.z > PLAN), L.filter(q => q.z <= PLAN)],
      fait = q => ({ z: q.z, dessin: oe => q.dessin(oe, m.lampe, m.t) });
    P.cire = 1;
    m.vent0 = 0;
    N.lanterne(1);
    P.prendreLampe();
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
    sc.decor = {
      derriere(g, r) {
        T.g = g;
        T.nuit = 0;
        horizon(r, m.t, loin.map(fait), plaine);
        if (!plaine) solDevant(r, m.t);
        mur ? rayonner(m.lampe, m.t, 0.8) : clarteAuSol(r);
      },
      roches(g, r) {
        T.g = g;
        if (r.vh > 700) carteDeLaLanterne(r, m.lampe);
      },
      devant(g, r) {
        T.g = g;
        dansLImage(r, () => pres.forEach(q => q.dessin(camera(r), m.lampe, m.t)));
        const l = m.lampe;
        if (l.lum > 0.02) lumiere(() => halo('#ffb454', l.x, l.y, 44, 0.24 * l.lum, 5));
      },
      teinte: teinte(m),
      cadrer(r, P, m, k) {
        const w = (vh * r.vw0) / r.vh0;
        viser(r, k, {
          x: P.x + P.f * w * 0.08,
          y: P.y - vh * assise - 14,
          vh,
          tout: { x: milieu, y: P.y - 250, vh: 760 },
        });
      },
    };
    N.essai = 1;
    N.e = {};
    N.ou = () => borne((P.x - enX(x0)) / K, 0, large);
    N.poser();
    return N;
  },
});
