/* ═════════════ LA LUNE ET LA VOILE, CE QU'ON VOIT ═════════════
   Le même chantier que le premier navire (epaves/) : une coque ouverte en long. La voile, elle, est au moteur : elle bouge. */
import { flaque } from '../decors/choses.js';
import { chalutier, grand } from '../decors/epaves.js';
import { fanal, teinte } from '../descente/decor.js';
import { aisselier, barrique, carene, echelle, mat, montant, piece, plancher } from '../epaves/bois.js';
import { chantier } from '../epaves/chantier.js';
import { flanc } from '../epaves/coque.js';
import { suite } from '../epaves/plan.js';
import { T, borne, dans, dansTous, doux, entre, halo, hasard, lumiere, placer, poly, rect } from '../film/dessin.js';
import { flammes } from '../grotte/coupe.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY } from '../monde/plan.js';
import { peau, strates } from '../monde/strates.js';
import { viser } from '../monde/vue.js';
import {
  BASSIN,
  CADRE,
  CLOISON,
  DUNE,
  FOND,
  LARGE,
  LUNE,
  MAT,
  NEF,
  PLAINE,
  POUPE,
  PROUE,
  PUITS,
  RIVE,
  RUPTURE,
  X,
  Y,
  arriere,
  fond,
  gaillard,
  pont,
  quille,
} from './plan.js';

export function Decor(N, { px, py }) {
  const { m, e } = N,
    [DX, DY] = [px(0) - enX(X), py(0) - enY(-Y)],
    { points, plats, prets, peindre, pendre } = chantier({ px, py }),
    choses = [
      grand(X - 34, 150, { cap: 0.3, gite: -0.36, tangage: 0.05 }),
      chalutier(X + 14, 156),
      grand(X + 30, 196, { cap: -0.5, gite: 0.42 }),
      flaque(X + 30, 128, 6, 1.4, 3),
      flaque(X + 52, 122, 9, 1.6, 8),
      flaque(X + 66, 134, 14, 2, 5),
    ].sort((a, b) => b.z - a.z),
    eclairer = flammes(m, 1e9, () => 1);
  for (const t of m.torches) t.dessin = g => fanal({ ...t, pied: null })(g);
  const [G, D] = LARGE,
    sable = points([
      ...PLAINE,
      ...suite(quille, 10.5, DUNE[0][0]).map(([u, v]) => [u, v + 0.05]),
      ...DUNE,
      [D + 60, 0.9],
      [D + 60, FOND - 30],
      [G - 60, FOND - 30],
      [G - 60, 0.95],
    ]),
    lit = u => 5.4 * doux(u, 34, 41) * (1 - doux(u, 43, 57));
  /* ── ce qui ne bouge pas ── */
  const mature = prets([...mat(MAT.u, 0.9, MAT.haut, 0.34, 0, 1), ...mat(37.2, 5.5, 12.6, 0.27, 0.5, 4)]),
    aFond = prets([
      ...barrique([20.9, 1.62], 0.5, 0, 0),
      ...barrique([19.8, 1.62], 0.5, 0, 1),
      ...barrique([18.4, 1.44], 0.5, Math.PI / 2, 0),
      ...barrique([11.6, 3.2], 0.5, 0.25, 1),
      ...barrique([36.4, 1.66], 0.5, 0, 0),
    ]),
    coupe = prets([
      ...carene(quille, fond, 5.25, 40.38),
      ...piece(fond, 0.22, 9.4, 37.8, { k: 3 }),
      ...montant(BASSIN.de - 0.38, BASSIN.de, 0.9, pont(BASSIN.de) - 0.1, 1),
      ...montant(PUITS.a, PUITS.a + 0.38, 0.9, arriere(PUITS.a) - 0.1, 2),
      ...montant(CLOISON.de, CLOISON.a, CLOISON.bas, CLOISON.haut - 0.1, 3),
      ...montant(RUPTURE - 0.34, RUPTURE, pont(RUPTURE) - 0.1, gaillard(RUPTURE) - 0.1, 5),
      ...piece(() => CLOISON.haut, 0.22, CLOISON.de - 0.08, CLOISON.a + 0.08, { k: 6 }),
      ...aisselier(RUPTURE + 0.02, gaillard(RUPTURE) - 0.24, 0.66, 0.9),
      ...plancher(gaillard, PROUE + 0.1, RUPTURE + 0.7, { k: 1, bout: [0, 1] }),
      ...plancher(pont, RUPTURE, BASSIN.de + 0.05, { k: 2 }),
      ...plancher(arriere, PUITS.a - 0.08, POUPE - 0.1, { k: 4 }),
      /* le beaupré : il pointe vers le navire d'où elle vient */
      [
        '#2b2136',
        [
          [7.6, 8.9],
          [-1.4, 12.1],
          [-1.4, 11.88],
          [7.6, 8.46],
        ],
        1,
      ],
      [
        '#4b3b50',
        [
          [7.6, 8.9],
          [-1.4, 12.1],
          [-1.4, 12.03],
          [7.6, 8.76],
        ],
        1,
      ],
      ...echelle(PROUE - 0.26, 1.1, gaillard(PROUE) + 0.1, 0.04),
      ...echelle(RUPTURE + 0.26, pont(RUPTURE), gaillard(RUPTURE) + 0.5),
      ...echelle(BASSIN.de + 0.26, 1, pont(BASSIN.de) + 0.5),
      ...echelle(CLOISON.a + 0.26, 1, CLOISON.haut + 0.5),
    ]),
    navire = points([
      ...suite(quille, 5.3, 40.3),
      ...suite(u => (u < 13 ? gaillard(u) : u < 24 ? pont(u) : arriere(u)), 5.4, 40.3).reverse(),
    ]);
  let fondDuNavire = null,
    vuDe = [1e9, 0];
  const regarder = r => {
    const oeil = [G + (r.cx + r.vw / 2) / K, -(r.cy + r.vh * 0.46) / K];
    if (Math.hypot(oeil[0] - vuDe[0], oeil[1] - vuDe[1]) < 0.12) return;
    vuDe = oeil;
    const f = flanc(oeil, NEF);
    fondDuNavire = { ...f, L: prets(f.L), contour: points(f.contour) };
  };
  const greement = () => {
    const { noeud } = fondDuNavire,
      tete = [MAT.u, MAT.haut - 0.8];
    pendre(tete, [-0.6, 11.8], 0.5, 0.5);
    pendre(tete, [37.4, 12.2], 0.6, 0.5);
    pendre([MAT.u, 15.4], noeud(14.6), 0.4, 0.42);
    pendre([37.5, 11.6], noeud(33), 0.5, 0.42);
    pendre([37.6, 12], [40, 8.6], 0.2, 0.42);
  };
  /* au bas de la dune, un doigt d'eau : le ciel y commence */
  const film = r => {
    const g = Math.max(px(RIVE), r.cx - 20),
      d = r.cx + r.vw + 20;
    if (d < g) return;
    const y = py(0.9);
    poly('#4f7f98', [g, y + 0.6, g + 60, y - 1.4, d, y - 1.4, d, y + 2.6, g + 40, y + 2.2], 0.9);
    poly('#a9d6df', [g + 14, y - 0.1, g + 60, y - 1.6, d, y - 1.6, d, y - 0.9, g + 60, y - 0.7], 0.9);
    for (let i = 0; i < 26; i++) {
      const x = px(RIVE) + 30 + 470 * hasard(i, 3);
      if (x > g && x < d) poly('#d9ecf0', [x - 5, y + 0.6, x, y + 0.2, x + 5, y + 0.6, x, y + 1], 0.5);
    }
  };
  /* la lune est au ciel : elle ne bouge pas dans l'image. Quand on est aux bassins, elle est juste là d'où vient sa lumière */
  const cadre = (r, { de, a, v, haut }) => ({
    ...{ x: px((de + a) / 2), y: py(v) },
    vh: Math.max(haut, ((a - de) * K * r.vh0) / r.vw0),
  });
  const enImage = r => {
    const c = cadre(r, CADRE),
      q = c.vh / 200;
    return [r.vw / (r.vh / 100) + (px(LUNE.ou[0]) - c.x) / q, 100 + (py(LUNE.ou[1]) - c.y) / q];
  };
  /* sous le nuage, il fait plus sombre */
  const assombrir = r => {
    if (e.nuage < 0.01) return;
    const { g } = T;
    g.save();
    g.globalCompositeOperation = 'multiply';
    rect('#8f99c4', r.cx - 5, r.cy - 5, r.vw + 10, r.vh + 10, 0.6 * e.nuage);
    g.restore();
  };
  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
  return {
    derriere: ici(r => {
      T.nuit = 0;
      regarder(r);
      const q = r.vh / 200,
        lune = enImage(r);
      m.clair.ou = [r.cx + lune[0] * q, r.cy + lune[1] * q];
      placer(DX, DY, 1, 0, () =>
        horizon(
          { ...r, cx: r.cx - DX, cy: r.cy - DY, ciel: { lune, nuage: e.nuage } },
          ...[m.t, choses, PLAN + 0.5, { lampe: null }],
        ),
      );
      peindre(mature);
      greement();
      peindre(fondDuNavire.L);
      peindre(aFond);
      dans(fondDuNavire.contour, () => eclairer(0.8));
    }),
    roches: ici(r => {
      dans(sable, () => strates(r, { g: G, py, lit }));
      peau(PLAINE.flat(), plats);
      peau(DUNE.flat(), plats);
      film(r);
      peindre(coupe);
      dansTous([sable, navire], () => eclairer(0.7));
    }),
    devant: ici(r => {
      assombrir(r);
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const u = N.ou().x,
        aspect = r.vw0 / r.vh0,
        aller = (a, b, k) => ({ x: entre(a.x, b.x, k), y: entre(a.y, b.y, k), vh: entre(a.vh, b.vh, k) }),
        marche = { x: P.x + 0.1 * 270 * aspect * P.f, y: P.y - 60, vh: 270 };
      /* les deux bassins, la voile et le treuil d'un seul coup d'œil */
      let c = aller(marche, cadre(r, CADRE), doux(u, 7, 13.6));
      c = aller(c, marche, doux(u, 38, 45));
      if (e.scene === 'loin') c = { x: px(19), y: py(7.6), vh: borne((66 * K) / aspect, 640, 1300), vif: 0.03 };
      if (e.scene === 'adieu') c = { x: P.x + 120, y: py(4.6), vh: 300, vif: 0.02 };
      viser(r, k, { vif: 0.045, ...c, tout: { x: px(24), y: py(9), vh: borne((76 * K) / aspect, 760, 1500) } });
    },
  };
}
