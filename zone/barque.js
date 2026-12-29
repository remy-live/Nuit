/* ═════════════ LA BARQUE AUX DEUX LANTERNES ═════════════ (une idée de Rémy)
   Aucune règle nouvelle : l'eau se lève vers la lumière, et ce qui flotte descend la pente. Une lanterne à la poupe lève l'arrière : la barque glisse en avant, sur sa propre vague.
   À la proue, elle recule. Les deux ensemble la portent plus haut. Aucune : elle s'arrête.
   Une lanterne de bateau a un volet : fermé, la flamme brûle toujours, mais l'eau ne la voit plus. */
import { T, halo, lumiere, placer, poly, rect, trait } from '../film/dessin.js';

/* sa coque, autour de son centre */
const COQUE = [
  [-50, -7],
  [52, -7],
  [40, 8],
  [-40, 8],
];
export const barque = (x, y) => ({ k: 'caisse', x, y, d: 0.3, contour: COQUE, dessin: peindre });
/* les potences : à quelle distance du milieu, et la hauteur du feu */
const [POUPE, PROUE, HAUT] = [-41, 43, -21];

function peindre(g, b) {
  const avant = T.g;
  T.g = g;
  placer(b.x, b.y, 1, b.a, () => {
    poly('#6d342f', [-54, -10, 57, -11, 41, 8, -41, 8]);
    poly('#a8553c', [-54, -10, -44, -7, 45, -7, 57, -11, 49, 0, -48, 0]);
    poly('#e0a06a', [-54, -10, -44, -7, 45, -7, 57, -11, 56, -9, 45, -5, -44, -5, -53, -8]);
    trait('#4c2530', -46, 3.4, 0.35, 45, 3.4, 0.35);
    for (const u of [-26, -4, 18, 36]) trait('#4c2530', u, -5, 0.3, u * 0.97, 7, 0.3);
  });
  T.g = avant;
}
function lanterne(t, sens) {
  return g => {
    const avant = T.g,
      { b, u, v } = t;
    T.g = g;
    placer(b.x, b.y, 1, b.a, () => {
      /* la potence, plantée dans le plat-bord */
      trait('#54303a', u + sens * 5, -8, 1.2, u + sens * 4, v - 7, 0.8);
      trait('#54303a', u + sens * 4.4, v - 6.6, 0.8, u - sens * 0.6, v - 7.4, 0.6);
      trait('#7d5a2c', u, v - 7, 0.35, u, v - 4.6, 0.35);
      poly('#c9954a', [u - 3, v - 2.8, u, v - 5.6, u + 3, v - 2.8]);
      rect(t.feu ? '#ffb454' : '#22344c', u - 2.6, v - 2.8, 5.2, 7);
      if (t.feu) {
        const w = Math.sin(performance.now() * 0.011 + u) * 0.3;
        poly('#fff0b8', [u - 1.2, v + 3.8, u - 1 + w, v + 0.8, u + w, v - 1.6, u + 1 + w, v + 1, u + 1.2, v + 3.8]);
      }
      /* le volet : fermé, il ne laisse qu'un fil de lumière */
      if (t.volet) {
        rect('#a87a3c', u - 2.8, v - 2.6, 5.6, 6.6);
        for (const y of [-0.6, 1.4]) trait('#7d5a2c', u - 2.6, v + y, 0.25, u + 2.6, v + y, 0.25);
        trait('#ffd488', u + 2.9, v - 2, 0.2, u + 2.9, v + 3.6, 0.2);
      }
      rect('#c9954a', u - 3.2, v + 4, 6.4, 1.4);
    });
    if (t.feu) lumiere(() => halo('#ffb454', t.x, t.y, 26, 0.45, 5));
    T.g = avant;
  };
}

/* pose ses deux lanternes, et ce que la main peut leur faire */
export function greer({ m, P }) {
  const b = m.corps.find(q => q.dessin === peindre);
  for (const [u, sens, ou] of [
    [POUPE, -1, 'à la poupe'],
    [PROUE, 1, 'à la proue'],
  ]) {
    const t = { x: b.x + u, y: b.y + HAUT, feu: 0, volet: 0, b, u, v: HAUT };
    t.dessin = lanterne(t, sens);
    m.torches.push(t);
    m.usages.push({
      get nom() {
        return t.feu ? `fermer le volet, ${ou}` : t.volet ? `ouvrir le volet, ${ou}` : `allumer la lanterne, ${ou}`;
      },
      get x() {
        return t.x;
      },
      get y() {
        return t.y;
      },
      r: 17,
      duree: 0.6,
      geste: 'leve',
      quand: () => t.feu || t.volet || (P.lampe && m.lampe.feu > 0),
      fais() {
        m.sons.push(t.feu || t.volet ? ['choc', 0.2, 'fer'] : 'feu');
        [t.feu, t.volet] = t.feu ? [0, 1] : [1, 0];
      },
    });
  }
}
