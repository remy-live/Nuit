/* ═════════════ LE BOUT DE LA VILLE, CE QU'ON VOIT ═════════════
   Les dernières maisons du quai, la potence, et le vide : la plaine où il y avait la mer, très loin en dessous. La rue et la roche sont celles de la ville et de la grotte. */
import { fanal, teinte } from '../descente/decor.js';
import { T, borne, dans, doux, entre, halo, lumiere, placer, poly, rond, trait } from '../film/dessin.js';
import { couches, flammes, murDuGrandPuits } from '../grotte/coupe.js';
import { GRAND, MASSES, SOUS, VIDE } from '../grotte/plan.js';
import { FENTES, Trappe, cadrerLaTrappe } from '../grotte/trappe.js';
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
  /* le brouillard est sur la ville ; il se défait vers le bord, où l'on voit la mer qui n'est plus là */
  const trappe = Trappe(m, { px, py }),
    brouillard = () => 1 - doux((P.x - px(0)) / K, 107, 117),
    /* dessous, il fait noir jusqu'à ce qu'elle en sorte, sa flamme reprise */
    noir = () => (N.e.fin ? 0 : 1 - doux(N.e.dehors, 0.4, 2.4)),
    ouverte = () =>
      N.e.leve > 0.06 || N.e.tire > 0.1
        ? [[PUITS.a - (PUITS.a - PUITS.de) * borne(N.e.leve * 2.4 + N.e.tire, 0, 1), PUITS.a]]
        : FENTES,
    jour = (x, y) => (N.e.dehors || ouverte() === FENTES || Math.abs(x - px((PUITS.de + PUITS.a) / 2)) > 24 ? 0 : 0.5);
  /* ce qu'il y a sous la ville, tel qu'elle l'a laissé, l'eau où ses lampes la tiennent */
  const dessous = r => {
    if (r.cx > px(GRAND.lac.a + 1)) return;
    dans(vide, () => {
      poly('#141a38', [r.cx, r.cy, r.cx + r.vw, r.cy, r.cx + r.vw, r.cy + r.vh, r.cx, r.cy + r.vh]);
      murDuGrandPuits(r, points);
      eclairer(0.9, false);
      for (const [a, b, plein, bas] of LAISSEE.eaux) {
        /* celle du grand puits monte et descend encore */
        const haut = a <= GRAND.de && b >= GRAND.a ? Math.min(plein, N.e.eau) : plein;
        if (haut <= bas) continue;
        poly('#0f4560', points([a, haut, b, haut, b, bas, a, bas]));
        poly('#3f8f9e', points([a, haut, b, haut, b, haut - 0.12, a, haut - 0.12]));
      }
    });
    for (const [u, v] of LAISSEE.feux) {
      if (px(u) < r.cx - 70) continue;
      lumiere(() => halo('#ffb454', px(u), py(v), 70, 0.45, 5));
      rond('#ffe9b0', px(u), py(v), 5, 5, 1, 8);
    }
  };
  /* la tranche de la rue, entre le pavé et la roche : elle prend la lumière des deux côtés */
  const tranche = points([60, SOUS, PUITS.de, SOUS, PUITS.de, SOL, 60, SOL]),
    apres = points([PUITS.a, SOUS, FALAISE, SOUS, FALAISE, SOL, PUITS.a, SOL]);
  const roche = r => {
    dans(masse, () => {
      for (const p of masses)
        dans(p, () => {
          couches(r, { px, py }, FOND - 70);
          eclairer(0.8, false);
        });
      /* la paroi prend un peu de lune, en deux pans */
      poly('#8a90bc', pans[0], 0.2);
      poly('#8a90bc', pans[1], 0.22);
    });
    for (const p of [tranche, apres]) dans(p, () => eclairer(0.6, false));
  };
  const lui = () => {
    const { il } = N.e;
    if (il.quoi === 'parti') return;
    if (il.quoi === 'cache') return;
    /* il sort de la brume, elle le reprend plus loin ; au bord du vide, elle n'est plus là */
    const sort = il.quoi === 'court' ? 1 - doux(il.t, 0, 0.4) : 0,
      pris = Math.max(sort, 0.95 * doux(il.x, 104, 109) * (1 - doux(il.x, 112, 119)));
    marin(px(il.x) - (il.quoi === 'file' ? 1.5 : 0), py(il.y), 0.7, {
      c: trappe.ombre(pris),
      ...{
        sens: il.sens,
        phase: il.pas,
        debout: il.debout,
        corde: il.quoi === 'file' || (il.quoi === 'saute' && il.t > 0.5) ? 1 : 0,
        t: m.t,
      },
    });
  };
  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
  /* sa lampe est posée devant tout : la brume ne la voile pas */
  const [lampe] = m.torches;
  lampe.dessin = () => {};
  for (const b of m.corps) if (b.trappe) b.dessin = () => {};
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
      const k = brouillard();
      trappe.ville(r, k);
      if (N.e.tire > 0 || N.e.leve > 0 || k) trappe.couvercle(N.e.leve, N.e.tire);
      eclairer(0.8, true);
      dessous(r);
      potence();
      lui();
    }),
    roches: ici(roche),
    devant: ici(r => {
      const { gestes } = N.e,
        k = brouillard(),
        chaud = lampe.feu ? doux(N.e.t, 3.6, 4.6) : 0;
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      trappe.noir(r, ouverte(), noir(), { bas: Math.min(PUITS.y, (py(0) - P.y) / K), chaud });
      if (N.e.t < 2) trappe.fumee(m.lampe, N.e.t + 0.7);
      trappe.brume(r, k);
      if (lampe.feu) {
        /* la rue arrête sa lumière ; il n'en descend que par le trou */
        dans([r.cx - 9, r.cy - 9, r.cx + r.vw + 9, r.cy - 9, r.cx + r.vw + 9, py(SOL), r.cx - 9, py(SOL)], () => {
          lumiere(() => halo('#ffb454', lampe.x, lampe.y, 70, 0.3, 6));
          fanal({ ...lampe, pied: null })(T.g);
        });
      }
      if (gestes) {
        const [main] = gestes.mains,
          loin = 1 - gestes.k,
          { epaule } = gestes;
        if (gestes.deux)
          trappe.bras([main[0] + 0.03, main[1] + 0.05], [epaule[0] + 0.06, epaule[1] + 0.07], { clair: Math.max(0.34, loin) });
        trappe.bras(main, epaule, { clair: Math.max(0.06, loin), doigts: gestes.deux ? [40, 62, 40] : [64, 84, 50] });
      }
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m, jour),
    cadrer(r, P, m, k) {
      const { t, dehors } = N.e;
      if (!dehors) return cadrerLaTrappe(r, k, { px, py }, (py(0) - P.y) / K, doux(t, 0.6, 1.8) * (1 - doux(t, 2.7, 3.7)));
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
