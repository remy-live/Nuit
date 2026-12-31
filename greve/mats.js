/* ═════════════ LES MÂTS ═════════════
   Une lanterne au bout d'une drisse. En bas, ses volets sont fermés : elle dort. Hissée, ils s'ouvrent, et sa lumière appelle l'eau. Dès qu'on l'amène, ils se referment : la flamme brûle toujours, mais l'eau ne la voit plus.
   Tout se fait du pied du mât : lui donner du feu, la hisser, l'amener ; et y reprendre sa flamme, si on l'a perdue. */
import { T, borne, doux, entre, halo, lumiere, poly, rect, trait } from '../film/dessin.js';
import { K } from '../monde/plan.js';
import { LANTERNE, MATS } from './plan.js';

const DUREE = 1.1, // le temps de la hisser
  OUVRE = 0.35; // à cette part de la montée, les volets s'ouvrent
export function Mats(N, { px, py }) {
  const { m, P } = N,
    L = MATS.map(q => {
      const t = {
        x: px(q.x + q.bras),
        y: py(q.sol + q.bas),
        feu: 0,
        volet: 1,
        prise: q.hisse || 0,
        but: q.hisse || 0,
        k: q.hisse || 0,
        q,
      };
      Object.assign(t, LANTERNE);
      t.dessin = g => peindre(g, t);
      m.torches.push(t);
      const pied = { x: px(q.x), y: py(q.sol + 1.5), r: 19 },
        aMoi = f => () => Math.abs(P.y - py(q.sol)) < 14 && f();
      m.usages.push(
        {
          ...{ ...pied, nom: 'donner du feu à la lanterne', duree: 0.6, a: 0.6, vers: t },
          quand: aMoi(() => !t.prise && P.lampe && m.lampe.feu),
          fais() {
            if (!m.lampe.feu) return;
            t.prise = 1;
            m.sons.push('feu');
          },
        },
        {
          ...{ ...pied, nom: 'reprendre du feu', duree: 0.6, a: 0.6 },
          quand: aMoi(() => t.prise && t.k < 0.05 && !t.but && P.lampe && !m.lampe.feu),
          fais() {
            Object.assign(m.lampe, { feu: 1, air: 1 });
            m.sons.push('feu');
          },
        },
        {
          ...{ ...pied, duree: 0.5, a: 0.35 },
          get nom() {
            return t.but ? 'amener la lanterne' : 'hisser la lanterne';
          },
          quand: aMoi(() => t.prise && (m.lampe.feu || !P.lampe || t.but)),
          fais() {
            t.but = t.but ? 0 : 1;
            m.sons.push('tissu', ['choc', 0.2, 'bois']);
          },
        },
      );
      return t;
    });
  const placer = t => (t.y = entre(py(t.q.sol + t.q.bas), py(t.q.sol + t.q.haut), doux(t.k, 0, 1)));
  const ouvrir = t => {
    const o = t.prise && t.but && t.k > OUVRE ? 1 : 0;
    if (o !== t.feu) m.sons.push(['choc', 0.16, 'fer']);
    t.feu = o;
    t.volet = o ? 0 : 1;
  };
  for (const t of L) (placer(t), ouvrir(t));
  /* le mât, sa vergue, ses échelons et sa drisse */
  const mat = t => {
    const { q } = t,
      X = px(q.x),
      Y = py(q.sol),
      s = Math.sign(q.bras),
      H = (q.haut + 1.1) * K,
      vx = px(q.x + q.bras),
      p = t.x,
      hv = Y - H + 9;
    poly('#241c34', [X - 3.4, Y + 8, X - 2, Y - H, X + 2, Y - H, X + 3.4, Y + 8]);
    poly('#5b4660', [X - 3.4 * s, Y + 8, X - 2 * s, Y - H, X - 0.7 * s, Y - H, X - 1.2 * s, Y + 8]);
    trait('#241c34', X - 5 * s, hv + 3, 1.6, vx + 4 * s, hv - 1, 1.1);
    trait('#5b4660', X - 5 * s, hv + 2, 0.5, vx + 4 * s, hv - 1.8, 0.4);
    trait('#241c34', X, hv + 21, 1.1, X + (vx - X) * 0.72, hv + 1, 0.9);
    /* un cerclage, un bout de voile qui reste */
    for (const h of [0.3, 0.62]) rect('#3a2f4c', X - 3, Y - H * h, 6, 2.2);
    /* la drisse : de la poulie à la lanterne, et le long du mât jusqu'à sa main */
    trait('#b09a72', p, hv, 0.55, t.x, t.y - 7, 0.55);
    trait('#b09a72', p, hv, 0.5, X + 2.6 * s, hv + 5, 0.5);
    trait('#b09a72', X + 2.6 * s, hv + 5, 0.5, X + 3.6 * s, Y - 26, 0.5);
    poly('#c9954a', [X + 3.6 * s - 1.6, Y - 28, X + 3.6 * s + 1.6, Y - 28, X + 3.6 * s + 1.2, Y - 22, X + 3.6 * s - 1.2, Y - 22]);
    rect('#3a2f4c', p - 1.8, hv - 2, 3.6, 4);
  };
  return {
    L,
    pas(dt) {
      for (const t of L) {
        t.k = borne(t.k + (Math.sign(t.but - t.k) * dt) / DUREE, Math.min(t.k, t.but), Math.max(t.k, t.but));
        placer(t);
        ouvrir(t);
      }
    },
    dessine: () => L.forEach(mat),
  };
}
/* la lanterne : ouverte, elle brûle ; fermée, il n'en passe qu'un fil, si elle a du feu */
function peindre(g, t) {
  const avant = T.g,
    { x, y } = t;
  T.g = g;
  poly('#c9954a', [x - 4.6, y - 5, x, y - 9, x + 4.6, y - 5]);
  if (t.feu) {
    rect('#ffb454', x - 3.8, y - 5, 7.6, 10);
    const w = 0.6 * Math.sin(performance.now() * 0.011 + x);
    poly('#fff0b8', [x - 2, y + 4.4, x - 1.6 + w, y - 0.4, x + w, y - 3.6, x + 1.6 + w, y, x + 2, y + 4.4]);
    lumiere(() => halo('#ffb454', x, y, 46, 0.4, 5));
  } else {
    rect('#8a6a40', x - 3.8, y - 5, 7.6, 10);
    for (const v of [-2.4, 0.2, 2.8]) trait('#5a4430', x - 3.6, y + v, 0.4, x + 3.6, y + v, 0.4);
    if (t.prise) {
      trait('#ffd488', x, y - 4.6, 0.5, x, y + 4.6, 0.5);
      lumiere(() => halo('#ffb454', x, y, 14, 0.3, 4));
    }
  }
  rect('#c9954a', x - 4.8, y + 5, 9.6, 2);
  T.g = avant;
}
