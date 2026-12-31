/* ═════════════ LES MÂTS ═════════════
   Une lanterne au bout d'une drisse. On lui donne du feu en bas ; puis on la hisse, on l'amène. Elle brûle toujours.
   Basse, elle boit ce qui est sous elle. Haute, elle ne touche plus l'eau, mais elle voit les autres lampes par-dessus les dunes, et ce qu'elle porte se partage. */
import { T, borne, doux, entre, halo, lumiere, poly, rect, trait } from '../film/dessin.js';
import { K } from '../monde/plan.js';
import { HAUTE, LANTERNE, MATS, POTENCE } from './plan.js';

const DUREE = 2; // le temps de la hisser, ou de l'amener
export function Mats(N, { px, py, surElle }) {
  const { m, P } = N,
    lanterne = q => {
      const t = { x: px(q.x), y: py(q.bas), feu: 0, but: 0, k: 0, q };
      t.dessin = g => peindre(g, t);
      m.torches.push(t);
      return t;
    },
    /* les gestes : lui donner du feu, y reprendre le sien, la hisser et l'amener. ici : là où elle les fait */
    gestes = (t, pied, ici) => {
      const a = f => () => ici() && f(),
        basse = () => t.k < 0.05 && !t.but;
      m.usages.push(
        {
          ...{ ...pied, nom: 'donner du feu à la lanterne', duree: 0.6, a: 0.6 },
          quand: a(() => !t.feu && basse() && P.lampe && m.lampe.feu),
          fais() {
            if (!m.lampe.feu) return;
            t.feu = 1;
            m.sons.push('feu');
          },
        },
        {
          ...{ ...pied, nom: 'reprendre du feu', duree: 0.6, a: 0.6 },
          quand: a(() => t.feu && basse() && P.lampe && !m.lampe.feu),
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
          quand: a(() => t.feu && (m.lampe.feu || !P.lampe || t.but)),
          fais() {
            t.but = t.but ? 0 : 1;
            m.sons.push('tissu', ['choc', 0.2, 'bois']);
          },
        },
      );
    },
    L = MATS.map(q => {
      const t = lanterne({ x: q.x + q.bras, bas: q.bas, haut: HAUTE, mat: q });
      Object.assign(t, LANTERNE);
      gestes(t, { x: px(q.x + 0.3 * Math.sign(q.bras)), y: py(q.sol + 1.3), r: 24 }, () => Math.abs(P.y - py(q.sol)) < 16);
      return t;
    }),
    /* celle de la potence n'appelle pas d'eau : elle est pour la mère, qui vient voir */
    signal = lanterne({ x: POTENCE.lampe, bas: POTENCE.bas, haut: POTENCE.haut });
  gestes(signal, { x: signal.x, y: signal.y, r: 26 }, surElle);
  const placer = t => (t.y = entre(py(t.q.bas), py(t.q.haut), doux(t.k, 0, 1)));
  /* le mât, sa vergue, ses échelons et sa drisse */
  const mat = t => {
    const q = t.q.mat,
      X = px(q.x),
      Y = py(q.sol),
      s = Math.sign(q.bras),
      H = Y - py(HAUTE + 1.1),
      hv = Y - H + 9;
    poly('#241c34', [X - 4, Y + 8, X - 2, Y - H, X + 2, Y - H, X + 4, Y + 8]);
    poly('#5b4660', [X - 4 * s, Y + 8, X - 2 * s, Y - H, X - 0.7 * s, Y - H, X - 1.4 * s, Y + 8]);
    trait('#241c34', X - 6 * s, hv + 3, 1.7, t.x + 5 * s, hv - 1, 1.1);
    trait('#5b4660', X - 6 * s, hv + 2, 0.5, t.x + 5 * s, hv - 1.8, 0.4);
    trait('#241c34', X, hv + 25, 1.2, X + (t.x - X) * 0.6, hv + 1, 0.9);
    for (const h of [0.2, 0.42, 0.66]) rect('#3a2f4c', X - 3.2, Y - H * h, 6.4, 2.2);
    /* la drisse : de la poulie à la lanterne, et le long du mât jusqu'à sa main */
    trait('#b09a72', t.x, hv, 0.55, t.x, t.y - 7, 0.55);
    trait('#b09a72', t.x, hv, 0.5, X + 2.6 * s, hv + 5, 0.5);
    trait('#b09a72', X + 2.6 * s, hv + 5, 0.5, X + 4 * s, Y - 26, 0.5);
    poly('#c9954a', [X + 4 * s - 1.6, Y - 28, X + 4 * s + 1.6, Y - 28, X + 4 * s + 1.2, Y - 22, X + 4 * s - 1.2, Y - 22]);
    rect('#3a2f4c', t.x - 1.8, hv - 2, 3.6, 4);
  };
  /* la potence, sur l'autre falaise */
  const potence = sol => {
    const { x, sommet } = POTENCE,
      [X, Y, h, p] = [px(x), py(sol), py(sommet), signal.x];
    poly('#241c34', [X - 4, Y + 4, X - 2.4, h, X + 2.4, h, X + 4, Y + 4]);
    poly('#5b4660', [X - 4, Y + 4, X - 2.4, h, X - 0.8, h, X - 1.2, Y + 4]);
    trait('#241c34', X + 22, h + 1, 2, p - 6, h + 5, 1.2);
    trait('#5b4660', X + 22, h, 0.6, p - 6, h + 4, 0.5);
    trait('#241c34', X, h + 34, 1.3, X - 62, h + 5, 1);
    trait('#b09a72', p, h + 5, 0.55, p, signal.y - 7, 0.55);
    trait('#b09a72', p + 9, h + 5, 0.5, p + 9, py(POTENCE.bas) + 12, 0.5);
    rect('#3a2f4c', p - 2, h + 2, 13, 4);
  };
  return {
    L,
    signal,
    pas(dt) {
      for (const t of [...L, signal]) {
        t.k = borne(t.k + (Math.sign(t.but - t.k) * dt) / DUREE, Math.min(t.k, t.but), Math.max(t.k, t.but));
        placer(t);
      }
    },
    dessine(sol) {
      L.forEach(mat);
      potence(sol);
    },
  };
}
function peindre(g, t) {
  const avant = T.g,
    { x, y } = t;
  T.g = g;
  poly('#c9954a', [x - 4.6, y - 5, x, y - 9, x + 4.6, y - 5]);
  rect(t.feu ? '#ffb454' : '#2b3350', x - 3.8, y - 5, 7.6, 10);
  if (t.feu) {
    const w = 0.6 * Math.sin(performance.now() * 0.011 + x);
    poly('#fff0b8', [x - 2, y + 4.4, x - 1.6 + w, y - 0.4, x + w, y - 3.6, x + 1.6 + w, y, x + 2, y + 4.4]);
    lumiere(() => halo('#ffb454', x, y, 46, 0.4, 5));
  } else for (const u of [-3.8, -0.4, 3]) rect('#c9954a', x + u, y - 5, 0.8, 10);
  rect('#c9954a', x - 4.8, y + 5, 9.6, 2);
  T.g = avant;
}
