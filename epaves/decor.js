/* ═════════════ LE CIMETIÈRE DES BATEAUX, CE QU'ON VOIT ═════════════
   Le premier navire est ouvert en long : on voit dans sa cale et dans son avant (coque.js, bois.js). Derrière, les autres, debout ou couchés, jusqu'à l'horizon. */
import { chalutier, grand } from '../decors/epaves.js';
import { flaque } from '../decors/choses.js';
import { fanal, teinte } from '../descente/decor.js';
import { T, borne, dans, dansTous, doux, entre, halo, lumiere, placer, poly, trait } from '../film/dessin.js';
import { flammes } from '../grotte/coupe.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY } from '../monde/plan.js';
import { peau, strates } from '../monde/strates.js';
import { viser } from '../monde/vue.js';
import { barrique, bossoir, carene, claireVoie, aisselier, echelle, mat, montant, piece, plancher, voile } from './bois.js';
import { flanc } from './coque.js';
import {
  AVANCEE,
  CABLE,
  CALE,
  CLOISON,
  DUNE,
  FIL,
  FOND,
  LARGE,
  PALIER,
  PILE,
  PLAINE,
  POUPE,
  PROUE,
  PUITS,
  SEUIL,
  TROU,
  X,
  Y,
  fond,
  gaillard,
  pont,
  quille,
  suite,
} from './plan.js';

export function Decor(N, { px, py }) {
  const { m, e } = N,
    [DX, DY] = [px(0) - enX(X), py(0) - enY(-Y)],
    points = L => L.flatMap(([u, v]) => [px(u), py(v)]),
    plats = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    /* des formes en mètres, prêtes à peindre */
    prets = L => L.map(([c, p, a]) => [c, points(p), a]),
    peindre = L => {
      for (const [c, p, a] of L) poly(c, p, a);
    },
    choses = [
      grand(X + 26, 140),
      grand(X + 76, 172, { cap: -0.5, gite: -0.3, tangage: -0.08 }),
      chalutier(X + 56, 130),
      grand(X - 6, 200, { cap: 0.7, gite: 0.4 }),
      flaque(X + 40, 123, 5, 1.4, 3),
      flaque(X + 16, 127, 4, 1.2, 8),
    ].sort((a, b) => b.z - a.z),
    eclairer = flammes(m, 1e9, () => 1);
  for (const t of m.torches) t.dessin = g => fanal({ ...t, pied: null })(g);

  /* le sable : la dune, ce que le navire y a creusé, la plaine */
  const sable = points([
      ...DUNE,
      ...suite(quille, POUPE, PLAINE[0][0]).map(([u, v]) => [u, v + 0.05]),
      ...PLAINE,
      [LARGE[1] + 60, 1],
      [LARGE[1] + 60, FOND - 30],
      [LARGE[0] - 60, FOND - 30],
      [LARGE[0] - 60, 9.6],
    ]),
    lit = u => 8.4 * (1 - doux(u, -2, 16.5));

  /* ── ce qui ne bouge pas ── */
  const mature = prets([
      ...voile([32.6, 14.3], [40.6, 15.2]),
      ...mat(36, 1, 18, 0.36, 0.35, 1),
      ...mat(CABLE.de[0], 5.6, CABLE.de[1] + 0.3, 0.25, -0.05, 2),
      ...bossoir([43.7, gaillard(43.7) - 0.1], [FIL.u + 0.14, FIL.v + 0.24]),
    ]),
    aFond = prets([
      ...barrique([16.35, 2.5], 0.5, 0, 0),
      ...barrique([15.6, 2.8], 0.5, 0.3, 1),
      ...barrique([35.95, 1.62], 0.5, 0, 1),
      ...barrique([36.95, 1.62], 0.5, 0, 0),
      ...barrique([36.45, 2.9], 0.5, Math.PI / 2, 1),
    ]),
    coupe = prets([
      ...carene(quille, fond, 13.55, PROUE),
      ...piece(fond, 0.22, 17.6, CLOISON.de, { k: 3 }),
      ...piece(() => SEUIL.v, 0.24, CLOISON.de - 0.06, SEUIL.a + 0.1, { k: 8 }),
      ...montant(CLOISON.de, CLOISON.de + 0.3, fond(CLOISON.de), SEUIL.v - 0.2, 9),
      ...montant(CALE.de - 0.34, CALE.de, 1, pont(CALE.de) - 0.1, 1),
      ...montant(CALE.a, CALE.a + 0.36, 0.9, pont(CALE.a) - 0.1, 2),
      ...montant(PUITS.de - 0.4, PUITS.de, 0.9, pont(PUITS.de) - 0.1, 3),
      ...montant(PILE.de, PILE.a, PILE.bas, pont(PILE.de) - 0.1, 4),
      ...montant(SEUIL.a, SEUIL.a + 0.3, SEUIL.v - 0.1, PALIER.v - 0.1, 6),
      ...montant(CLOISON.de, CLOISON.a, CLOISON.bas, gaillard(CLOISON.de) - 0.1, 5),
      ...plancher(pont, 13.7, CALE.de + 0.02, { k: 1 }),
      ...plancher(pont, CALE.a - 0.1, PUITS.de + 0.12, { k: 2 }),
      ...piece(pont, 0.24, PILE.de - 0.08, PILE.a + 0.08, { k: 4 }),
      ...claireVoie(pont, PUITS.de + 0.2, PUITS.de + 3.9),
      ...plancher(() => PALIER.v, SEUIL.a - 0.08, PALIER.a + 0.4, { k: 7 }),
      ...aisselier(CLOISON.de + 0.04, gaillard(44) - 0.2, -1.75, 1.7),
      ...plancher(gaillard, AVANCEE, TROU.de, { k: 5, bout: [1, 0] }),
      ...plancher(gaillard, TROU.a, PROUE - 0.2, { k: 6 }),
      /* le beaupré */
      [
        '#2b2136',
        [
          [51.4, 10.12],
          [59.4, 13.12],
          [59.4, 12.9],
          [51.4, 9.7],
        ],
        1,
      ],
      [
        '#4b3b50',
        [
          [51.4, 10.12],
          [59.4, 13.12],
          [59.4, 13.05],
          [51.4, 9.98],
        ],
        1,
      ],
      ...echelle(CALE.de + 0.26, fond(CALE.de) + 0.1, pont(CALE.de) + 0.5),
      ...echelle(PILE.de - 0.26, fond(PILE.de) + 0.1, pont(PILE.de) + 0.5),
      ...echelle(PILE.a + 0.26, fond(PILE.a) + 0.1, pont(PILE.a) + 0.5),
      ...echelle(CLOISON.a + 0.26, SEUIL.v, gaillard(CLOISON.a) + 0.5),
      ...echelle(PROUE + 0.26, 1.4, gaillard(PROUE) + 0.1, 0.04),
    ]),
    navire = points([
      ...suite(quille, 13.6, PROUE),
      ...suite(u => (u < AVANCEE ? pont(u) : gaillard(u)) + 0.02, 13.6, PROUE).reverse(),
    ]);

  /* ── le flanc du fond ── il dépend d'où l'on regarde : on ne le refait que si l'œil a vraiment bougé */
  let fondDuNavire = null,
    vuDe = [1e9, 0];
  const regarder = r => {
    const oeil = [LARGE[0] + (r.cx + r.vw / 2) / K, -(r.cy + r.vh * 0.46) / K];
    if (Math.hypot(oeil[0] - vuDe[0], oeil[1] - vuDe[1]) < 0.12) return;
    vuDe = oeil;
    const f = flanc(oeil);
    fondDuNavire = { ...f, L: prets(f.L), contour: points(f.contour) };
  };
  /* un cordage qui pend, d'un point à l'autre */
  const pendre = (a, b, mou, w, c = '#8a7768') => {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14,
        q = [entre(a[0], b[0], k), entre(a[1], b[1], k) - mou * 4 * k * (1 - k)];
      trait(c, px(p[0]), py(p[1]), w, px(q[0]), py(q[1]), w);
      p = q;
    }
  };
  const greement = () => {
    const { noeud } = fondDuNavire;
    pendre([36.1, 18.6], [CABLE.de[0], CABLE.de[1] - 0.7], 0.5, 0.5);
    pendre([36.1, 18.6], [51.6, 10], 0.4, 0.5);
    pendre([36.1, 16.8], noeud(22.6), 0.9, 0.42);
    pendre([33.2, 14.3], [33, 10.6], 0, 0.42);
    pendre([40.4, 15.1], noeud(45.6), 0.7, 0.42);
  };
  /* la chaîne qui va du radeau à la herse : elle passe sur deux rouets, sous le gaillard */
  const chaine = () => {
    const { radeau } = N,
      [herse] = m.vantaux,
      x0 = radeau.x + radeau.w / 2 - 3,
      haut = py(gaillard(45)) + 13,
      x1 = herse.x,
      maillons = (x, y, X, Y) => {
        const n = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / 3.4));
        for (let i = 0; i < n; i++) {
          const [a, b] = [(i + 0.12) / n, (i + 0.88) / n],
            c = i % 2 ? '#8d8894' : '#6a6678';
          trait(c, entre(x, X, a), entre(y, Y, a), i % 2 ? 0.45 : 0.7, entre(x, X, b), entre(y, Y, b), i % 2 ? 0.45 : 0.7);
        }
      };
    maillons(x0, haut, x0, radeau.y - radeau.h / 2);
    maillons(x0, haut, x1, haut);
    maillons(x1, haut, x1, herse.b.y - herse.h / 2);
    for (const x of [x0 + 2, x1 - 2])
      for (const [r, c] of [
        [3.4, '#241a30'],
        [2.4, '#8f6a58'],
        [0.8, '#241a30'],
      ])
        poly(
          c,
          Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * 0.5236), haut + 1.5 + r * Math.sin(i * 0.5236)]).flat(),
        );
  };
  m.vantaux[0].dessin = (g, { x, b, h }) => {
    /* vue par la tranche : ses barreaux, ses traverses, ses pointes */
    const [haut, bas] = [b.y - h / 2, b.y + h / 2];
    T.g = g;
    trait('#241a30', x, haut, 1.6, x, bas - 3, 1.6);
    trait('#8d8894', x - 0.6, haut, 0.5, x - 0.6, bas - 3, 0.5);
    for (let y = haut + 3; y < bas - 4; y += 7) poly('#6a6678', [x - 3, y, x + 3, y, x + 3, y + 1.8, x - 3, y + 1.8]);
    poly('#241a30', [x - 1.8, bas - 3.6, x + 1.8, bas - 3.6, x, bas]);
  };

  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
  return {
    derriere: ici(r => {
      T.nuit = 0;
      regarder(r);
      placer(DX, DY, 1, 0, () => horizon({ ...r, cx: r.cx - DX, cy: r.cy - DY }, m.t, choses, PLAN + 0.5, { lampe: null }));
      peindre(mature);
      greement();
      peindre(fondDuNavire.L);
      peindre(aFond);
      dans(fondDuNavire.contour, () => eclairer(0.8));
    }),
    roches: ici(r => {
      dans(sable, () => strates(r, { g: LARGE[0], py, lit }));
      peau(DUNE.flat(), plats);
      peau(PLAINE.flat(), plats);
      chaine();
      peindre(coupe);
      dansTous([sable, navire], () => eclairer(0.7));
    }),
    devant: ici(r => {
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const u = N.ou().x,
        aspect = r.vw0 / r.vh0,
        cadre = (a, b, v, vh) => ({ x: px((a + b) / 2), y: py(v), vh: Math.max(vh, ((b - a) * K) / aspect) }),
        aller = (a, b, k) => ({ x: entre(a.x, b.x, k), y: entre(a.y, b.y, k), vh: entre(a.vh, b.vh, k) }),
        marche = { x: P.x + 0.1 * 270 * aspect * P.f, y: P.y - 60, vh: 270 };
      /* la cale se voit d'un coup, d'un mât à l'autre ; et les deux puits aussi, du câble au treuil */
      let c = aller(marche, cadre(12.8, 37.6, 6.2, 320), doux(u, 9.5, 15));
      c = aller(c, cadre(36, 54.2, 5.9, 300), doux(u, 34.8, 37.4));
      c = aller(c, marche, doux(u, 55, 60));
      if (e.scene === 'loin') c = { x: px(26), y: py(8.5), vh: borne((78 * K) / aspect, 760, 1500), vif: 0.03 };
      if (e.scene === 'adieu') c = { x: P.x + 90, y: py(9.6), vh: 380, vif: 0.02 };
      viser(r, k, { vif: 0.045, ...c, tout: { x: px(29), y: py(9), vh: borne((86 * K) / aspect, 800, 1700) } });
    },
  };
}
