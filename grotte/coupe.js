/* ═════════════ LA ROCHE EN COUPE ═════════════ sous la ville : ses couches, de la couleur du quai à la nuit. La même, vue de la grotte ou de la falaise. */
import { borne, doux, hasard, melange, poly } from '../film/dessin.js';
import { rayonner } from '../monde/clarte.js';
import { K } from '../monde/plan.js';
import { GRAND, lampeDeNiche } from './plan.js';

export const PANS = [0, 1, 2, 3, 4].map(i => melange('#1b2748', '#0d1024', i / 4));
const ROCHE = ['#5a4c67', '#483d5e', '#352f52', '#20213f', '#151830', '#0f1226', '#0b0e1f', '#080b18'],
  COUCHES = [9, 0.9, -1.9, -4.9, -8.4, -12.2, -19, -27],
  /* à gauche, la rue est plus basse : les premières couches descendent avec elle */
  pente = (u, i) => (i < 3 ? (-3.2 + i) * doux(47 - u, 0, 6) : 0);
/* fond : jusqu'où elle descend ; px, py : des mètres de la ville à la carte */
export function couches(r, { px, py }, fond) {
  const [a, b] = [r.cx - 5, r.cx + r.vw + 5],
    u0 = (a - px(0)) / K,
    u1 = (b - px(0)) / K;
  COUCHES.forEach((v, i) => {
    const p = [];
    for (let u = Math.floor(u0 / 3) * 3; u <= u1 + 3; u += 3)
      p.push(px(u), py(v + pente(u, i) + 0.7 * Math.sin(u * 0.23 + i * 1.9) + 0.5 * (hasard(u, i) - 0.5)));
    poly(ROCHE[i], [...p, b + 80, py(fond) + 200, a - 80, py(fond) + 200]);
  });
}
/* le grand puits : plus on monte, plus c'est la main de l'homme. Dans la roche, deux rails ; puis des pierres taillées, jusqu'à la voûte qui porte la rue. */
export function murDuGrandPuits(r, points) {
  const { de, a, fond } = GRAND,
    [x0, , x1] = points([de, 0, a, 0]);
  if (x1 < r.cx || x0 > r.cx + r.vw) return;
  for (let k = 0; k < 4; k++) {
    const y = -9 + k * 2.6,
      p = [];
    for (let u = de - 0.4; u <= a + 0.4; u += 1.05)
      p.push(u, y + 0.5 * Math.sin(u * 1.7 + k * 2) + 0.4 * (hasard(k, Math.round(u * 3)) - 0.5));
    poly(melange('#141a38', '#33305a', k / 3), points([...p, a + 0.4, 4, de - 0.4, 4]));
  }
  /* des assises : de plus en plus régulières */
  for (let k = 0, y = -4.4; y < GRAND.trappe.y; k++, y += 0.56) {
    const net = borne((y + 4.4) / 4, 0, 1);
    for (let i = 0, u = de - 0.6 * (k % 2) - 0.3; u < a; i++) {
      const l = 0.95 + 0.5 * hasard(k, i + 40);
      if (hasard(k, i + 70) < 0.25 + 0.6 * net)
        poly(
          melange('#2b2c54', '#51456c', net),
          points([u, y, u + l - 0.07, y, u + l - 0.07, y + 0.49, u, y + 0.49]),
          0.35 + 0.4 * net * hasard(i, k + 9),
        );
      u += l;
    }
  }
  /* le creux de chaque lampe : une petite voûte de pierre, un crochet */
  for (const q of GRAND.niches) {
    const [x, y] = lampeDeNiche(q);
    poly(
      '#12142c',
      points([
        x - 0.42,
        y - 0.62,
        x + 0.42,
        y - 0.62,
        x + 0.42,
        y + 0.5,
        x + 0.22,
        y + 0.82,
        x - 0.22,
        y + 0.82,
        x - 0.42,
        y + 0.5,
      ]),
    );
    poly('#5a4e78', points([x - 0.52, y - 0.72, x + 0.52, y - 0.72, x + 0.52, y - 0.6, x - 0.52, y - 0.6]));
    poly('#54303a', points([x - 0.03, y + 0.8, x + 0.03, y + 0.8, x + 0.03, y + 0.42, x - 0.03, y + 0.42]));
  }
  for (const x of [de + 1.75, a - 1.87]) {
    poly('#39436a', points([x, fond, x + 0.12, fond, x + 0.12, 2.6, x, 2.6]));
    for (let y = fond + 0.6; y < 2.6; y += 1.5)
      poly('#4a5578', points([x - 0.1, y, x + 0.22, y, x + 0.22, y + 0.12, x - 0.1, y + 0.12]));
  }
}
/* ce que les flammes ravivent, dans la rue (dehors) ou dessous. Le quai est épais : d'un côté à l'autre, il ne passe de lumière que par un trou, tant() dit combien. */
export const flammes = (m, quai, tant) => (a, dehors) => {
  const passe = q => (q.y < quai === dehors ? 1 : tant());
  for (const q of m.torches) if (q.feu) rayonner({ x: q.x, y: q.y, lum: 0.85 }, m.t, a * passe(q));
  rayonner(m.lampe, m.t, a * passe(m.lampe));
};
