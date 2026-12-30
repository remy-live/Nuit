/* ═════════════ L'ALGUE GÉANTE ═════════════
   Elle est pleine d'eau, et l'eau aime la lumière. Dans le noir, elle est couchée sur le sable ; qu'une flamme approche, et elle se dresse. Tant que la flamme est là, elle porte Doriane : c'est une échelle. La flamme s'éteint, elle se recouche, et la repose par terre.
   { x : son pied ; bas, haut : le sol, et le bord qu'elle atteint, debout ; s : de quel côté est la roche ; sol(x) : où elle se couche } */
import { ALGUES, souplesse } from '../decors/plat.js';
import { T, borne, entre, hasard, melange, poly } from '../film/dessin.js';
import { eclaire, lueur } from '../monde/clarte.js';

const PORTEE = 100, // à cette distance, elle ne sent plus la flamme
  TENDUE = 45; // plus près, elle est toute droite
export function Algue(m, { x, bas, haut, s, sol }) {
  const L = bas - haut,
    corps = souplesse(9, 2.4, 6),
    e = { x, y0: bas, y1: bas, s, mene: false }; // l'échelle qu'elle est, quand elle est debout
  m.sc.echelles.push(e);
  /* la plus proche lumière, d'où qu'elle vienne, le long d'elle */
  const lumiere = () =>
    [m.lampe, ...m.torches].reduce(
      (k, l) =>
        l.feu ? Math.max(k, borne((PORTEE - Math.hypot(l.x - x, l.y - borne(l.y, haut, bas))) / (PORTEE - TENDUE), 0, 1)) : k,
      0,
    );
  let k = 0;
  function pas(dt) {
    const but = lumiere();
    /* elle se dresse sans hâte, elle retombe un peu plus vite */
    k += (but - k) * (1 - Math.exp(-dt * (but > k ? 1.9 : 2.6)));
    if (but === 1 && k > 0.985) k = 1;
    corps.vers(k, m.t);
    /* elle porte jusqu'où on la voit dressée, pas plus haut */
    const debout = borne((corps.en(0.7) - 0.35) / 0.62, 0, 1);
    e.y1 = bas - 2;
    e.y0 = debout > 0 ? entre(bas - 22, haut, debout) : bas - 2;
    e.mene = debout === 1;
  }
  /* une fronde, du pied à la pointe : [x, y] */
  function fronde(j, long) {
    const n = 26,
      P = [[x + j * 1.6, bas + 3]],
      pasDe = (L * long) / n;
    for (let i = 1; i <= n; i++) {
      const u = i / n,
        droite = corps.en(u * 0.8),
        a = -s * (1 - droite) * 1.62 + 0.09 * Math.sin(m.t * 0.9 - u * 5 + j * 1.7) * (0.3 + u) + j * 0.05 * (1 - u) * droite,
        q = P[i - 1],
        X = q[0] + Math.sin(a) * pasDe,
        Y = q[1] - Math.cos(a) * pasDe;
      P.push([X, Math.min(Y, sol(X) - 1.6 - Math.abs(j) * 1.1)]);
    }
    return P;
  }
  /* devant : la moitié de ses frondes passe devant Doriane, qui grimpe dedans */
  function dessiner(devant) {
    const l = m.lampe,
      n = 26;
    for (const j of devant ? [1] : [-2, 2, -1, 0]) {
      const P = fronde(j, [0.86, 1.03, 1.06, 1, 0.74][j + 2]),
        c0 = ALGUES[(j + 7) % ALGUES.length],
        large = u =>
          (j ? 3.4 : 2.6) * Math.sin(Math.PI * (0.1 + 0.88 * u)) ** 0.6 * (1 + 0.18 * Math.sin(u * 40 + j * 2 + m.t * 0.6)),
        c = (couleur, [a, b]) => eclaire(couleur, lueur(l, a, b)),
        cote = i => {
          const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(n, i + 1)]],
            d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
        };
      /* le ruban, par morceaux : chacun prend la lumière de l'endroit où il est */
      for (let i = 0; i < n; i++) {
        const [p, q] = [P[i], P[i + 1]],
          [a, b] = [cote(i), cote(i + 1)],
          [w, v] = [large(i / n), large((i + 1) / n)];
        poly(c(c0, p), [
          p[0] - a[0] * w,
          p[1] - a[1] * w,
          q[0] - b[0] * v,
          q[1] - b[1] * v,
          q[0] + b[0] * v,
          q[1] + b[1] * v,
          p[0] + a[0] * w,
          p[1] + a[1] * w,
        ]);
        poly(c(melange(c0, '#d8e0a8', 0.16), p), [
          p[0],
          p[1],
          q[0],
          q[1],
          q[0] + b[0] * v,
          q[1] + b[1] * v,
          p[0] + a[0] * w,
          p[1] + a[1] * w,
        ]);
      }
      /* des feuilles et leurs flotteurs, de part et d'autre de la tige : ce sont ses barreaux */
      if (j) continue;
      for (let i = 3; i < n; i += 2) {
        const p = P[i],
          [a, b] = cote(i),
          f = i % 4 === 3 ? 1 : -1,
          H = 11 + 4 * hasard(i, 5),
          [dx, dy] = [-b * 0.55 + a * f, a * 0.55 + b * f].map(v => v),
          X = p[0] + dx * H,
          bout = [X, Math.min(p[1] + dy * H + 2.5, sol(X) - 1)];
        poly(c('#5f8466', p), [
          p[0],
          p[1] - 1.6,
          (p[0] + bout[0]) / 2 + dy * 2.4,
          (p[1] + bout[1]) / 2 - dx * 2.4 - 1,
          ...bout,
          (p[0] + bout[0]) / 2 - dy * 2,
          (p[1] + bout[1]) / 2 + dx * 2,
          p[0],
          p[1] + 1.4,
        ]);
        const [u, v, r] = [p[0] + dx * 3.6, p[1] + dy * 3.6, 1.9];
        poly(c('#9fb27a', p), [
          u - r,
          v,
          u - r * 0.6,
          v - r,
          u + r * 0.6,
          v - r,
          u + r,
          v,
          u + r * 0.6,
          v + r,
          u - r * 0.6,
          v + r,
        ]);
      }
    }
  }
  return {
    pas,
    dessiner(g, devant) {
      const avant = T.g;
      T.g = g;
      dessiner(devant);
      T.g = avant;
    },
    get debout() {
      return k;
    },
  };
}
