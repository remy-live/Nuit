/* ═════════════ LE BOUT DE LA VILLE, CE QU'ON VOIT ═════════════
   Les dernières maisons du quai, la potence, et le vide : la plaine où il y avait la mer, très loin en dessous. La rue et la roche sont celles de la ville et de la grotte. */
import { fanal, teinte } from '../descente/decor.js';
import { T, borne, dans, entre, halo, lumiere, melange, placer, poly, rond, trait } from '../film/dessin.js';
import { couches, flammes, murDuGrandPuits } from '../grotte/coupe.js';
import { GRAND, MASSES, SOUS, VIDE } from '../grotte/plan.js';
import { marin } from '../marin/marin.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { LOINTAINS, rue } from '../quartier/decor.js';
import { FALAISE } from '../quartier/plan.js';
import { CORDE, FOND, LAISSEE, PAROI, POTENCE, PUITS, SOL } from './plan.js';

const BOIS = ['#4a3440', '#6b4a4c', '#8f6a60'];
export function Decor(N, { px, py, DX }) {
  const { m, P } = N,
    points = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    masse = points([...PAROI, 60, -110, -40, -110, -40, -1.1, 45.2, -1.1, 45.2, SOUS, FALAISE, SOUS].slice(2)),
    vide = points(VIDE),
    masses = MASSES.map(points),
    ville = [...LOINTAINS, ...rue(0, { fissure: () => 1 })];
  /* ce que la lune touche de la paroi : du bord vers l'intérieur, plus ou moins large selon les saillies */
  const pans = [1, 0.42].map(l => {
    const bord = PAROI.slice(2),
      dedans = [];
    for (let i = bord.length - 2; i >= 0; i -= 2)
      dedans.push(bord[i] - l * (i ? 1.1 + 0.9 * Math.abs(Math.sin(i * 1.7)) : 0.1), bord[i + 1] + 0.9);
    return points([FALAISE, SOUS, ...bord, ...dedans]);
  });
  const eclairer = flammes(m, py(SOL), () => 0.25);
  /* la potence : un mât, un bras, une jambe de force, et la corde au bout */
  const potence = () => {
    const { x, haut, bras } = POTENCE,
      p = (c, ...L) => poly(c, points(L));
    p(BOIS[0], x - 0.13, SOL, x + 0.13, SOL, x + 0.1, haut + 0.3, x - 0.1, haut + 0.3);
    p(BOIS[2], x - 0.13, SOL, x - 0.05, SOL, x - 0.03, haut + 0.3, x - 0.1, haut + 0.3);
    p(BOIS[0], x + 0.05, haut - 1.7, x + 0.2, haut - 1.75, x + 2.1, haut - 0.1, x + 1.86, haut - 0.1);
    p(BOIS[1], x - 0.7, haut - 0.14, bras, haut - 0.1, bras, haut + 0.1, x - 0.7, haut + 0.14);
    p(BOIS[2], x - 0.7, haut + 0.04, bras, haut + 0.03, bras, haut + 0.1, x - 0.7, haut + 0.14);
    p(BOIS[0], x - 0.5, SOL, x + 0.5, SOL, x + 0.2, SOL + 0.34, x - 0.2, SOL + 0.34);
    trait('#a08458', px(CORDE.x), py(haut + 0.02), 1.5, px(CORDE.x), py(CORDE.haut), 1.2);
  };
  /* la trappe, tirée à côté du trou, et la lueur qui en sort */
  const trappe = () => {
    const { de, a, y } = PUITS,
      p = (c, x0, y0, x1, y1) => poly(c, points([x0, y0, x1, y0, x1, y1, x0, y1]));
    lumiere(() => {
      for (let i = 0; i < 4; i++)
        poly('#e09050', points([de, y, a, y, a + 0.12 * i, SOL + 0.2 + i * 0.35, de - 0.12 * i, SOL + 0.2 + i * 0.35]), 0.09);
    });
    p(BOIS[0], de - 2, SOL + 0.02, de - 0.4, SOL + 0.2);
    p(BOIS[2], de - 2, SOL + 0.13, de - 0.4, SOL + 0.2);
  };
  /* ce qu'il y a sous la ville, tel qu'elle l'a laissé, l'eau où ses lampes la tiennent */
  const dessous = r => {
    if (r.cx > px(GRAND.lac.a + 1)) return;
    dans(vide, () => {
      poly('#141a38', [r.cx, r.cy, r.cx + r.vw, r.cy, r.cx + r.vw, r.cy + r.vh, r.cx, r.cy + r.vh]);
      murDuGrandPuits(r, points);
      eclairer(0.9, false);
      for (const [a, b, haut, bas] of LAISSEE.eaux) {
        poly('#0f4560', points([a, haut, b, haut, b, bas, a, bas]));
        poly('#3f8f9e', points([a, haut, b, haut, b, haut - 0.12, a, haut - 0.12]));
      }
    });
    /* le pavé s'ouvre sur le puits */
    poly('#2c2a50', points([PUITS.de, SOUS, PUITS.a, SOUS, PUITS.a, SOL + 0.01, PUITS.de, SOL + 0.01]));
    for (const [u, v] of LAISSEE.feux) {
      if (px(u) < r.cx - 70) continue;
      lumiere(() => halo('#ffb454', px(u), py(v), 70, 0.45, 5));
      rond('#ffe9b0', px(u), py(v), 5, 5, 1, 8);
    }
  };
  const roche = r => {
    dans(masse, () => {
      for (const p of masses) dans(p, () => couches(r, { px, py }, FOND - 70));
      /* la paroi prend un peu de lune, en deux pans */
      poly('#8a90bc', pans[0], 0.2);
      poly('#8a90bc', pans[1], 0.22);
    });
    trappe();
    eclairer(0.8, false);
  };
  const lui = () => {
    const { il } = N.e;
    if (il.quoi === 'parti') return;
    marin(px(il.x) - (il.quoi === 'file' ? 1.5 : 0), py(il.y), 0.7, {
      ...{
        sens: il.sens,
        phase: il.pas,
        debout: il.debout,
        corde: il.quoi === 'file' || (il.quoi === 'saute' && il.t > 0.5) ? 1 : 0,
        t: m.t,
      },
      c: melange('#10122a', '#0a0c1c', borne((SOL - il.y) / 12, 0, 1)),
    });
  };
  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
  for (const q of m.torches) q.dessin = g => fanal({ ...q, pied: null })(g);
  return {
    derriere: ici(r => {
      T.nuit = 0;
      placer(DX, 0, 1, 0, () =>
        horizon(
          { ...r, cx: r.cx - DX },
          m.t,
          ville.map(q => ({ z: q.z, dessin: oe => q.dessin(oe, m.lampe, m.t, r) })),
          PLAN + 0.5,
          { lampe: m.lampe },
        ),
      );
      eclairer(0.8, true);
      dessous(r);
      potence();
      lui();
    }),
    roches: ici(roche),
    devant: ici(r => {
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      for (const q of m.torches) if (q.feu) lumiere(() => halo('#ffb454', q.x, q.y, 70, 0.3, 6));
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const vite = borne((Math.abs(P.vy) - 120) / 260, 0, 1),
        /* près du bord, on voit le vide ; à la corde, elle est au milieu */
        bord = borne((P.x - px(113)) / (7 * K), 0, 1),
        vh = entre(240, 350, bord),
        w = (vh * r.vw0) / r.vh0;
      viser(r, k, {
        x: P.x + w * entre(0.17, 0.1, bord),
        y: P.y - vh * entre(0.2, 0.04, bord) - 14 + 40 * vite,
        vh,
        vif: entre(0.06, 0.2, vite),
        tout: { x: px(100), y: py(-4), vh: borne((82 * K * r.vh0) / r.vw0, 860, 1300) },
      });
    },
  };
}
