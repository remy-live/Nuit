/* ═════════════ VU DE DESSOUS ═════════════ Mêmes règles que le film : une fonction du temps, sans mémoire. */
import { T, borne, dans, doux, entre, halo, hasard, lumiere, melange, poly, rect } from '../film/dessin.js';

/* sous le quai, dans le noir. Une fente de lumière au plafond : c'est sa lanterne, là-haut. Elle court, elle se ramifie, la pierre s'ouvre, et tout vient vers nous. */
const FENTE = [-62, -5, -40, 3, -24, -4, -9, 2, 0, 0, 12, -3, 27, 4, 44, -2, 66, 5],
  BRANCHES = [
    [0.5, -24, -4, -30, -18, -22, -30],
    [0.62, 12, -3, 20, -16, 14, -30],
    [0.75, -9, 2, -16, 14, -8, 27],
    [0.9, 27, 4, 24, 17, 34, 28],
    [1.05, -40, 3, -52, 14, -50, 26],
  ],
  CEDE = 1.75;
export const PAR_DESSOUS = {
  net: 1,
  duree: 2.35,
  bruits: [
    [0.35, 'choc', 0.4, 'pierre'],
    [0.85, 'choc', 0.55, 'pierre'],
    [1.3, 'choc', 0.7, 'pierre'],
    [CEDE, 'casse'],
  ],
  dessine(t) {
    const { W } = T,
      X = W * 0.5,
      Y = 58,
      ouvre = doux(t, 0.2, CEDE) * 0.9 + 2.2 * doux(t, CEDE, 2.3),
      tremble = (doux(t, 0.3, 0.5) * 0.5 + doux(t, 1.2, CEDE)) * Math.sin(t * 71) * 0.7,
      chute = Math.max(0, t - CEDE),
      zoom = 1.25 + 0.12 * t,
      P = (u, v) => [X + u * zoom + tremble, Y + v * zoom * 0.62];
    rect('#080916', -10, -10, W + 20, 220);
    /* la voûte, en grands pans, qui s'éloigne vers le haut ; la lueur en prend le bord */
    for (let i = 0; i < 5; i++) {
      const k = 1 - i * 0.17,
        p = [];
      for (let j = 0; j < 15; j++) {
        const a = (j / 15) * Math.PI * 2,
          R = k * (1 + 0.13 * (hasard(j, i + 3) - 0.5));
        p.push(X + Math.cos(a) * W * 0.62 * R, Y + 10 + Math.sin(a) * 128 * R);
      }
      poly(melange('#0c0e22', '#2b2c50', (i / 4) * (0.45 + 0.4 * borne(ouvre, 0, 1))), p);
    }
    /* la lumière descend par la fente : des lames, dans la poussière */
    lumiere(() => {
      halo('#d8874a', X, Y, 60 + 50 * ouvre, 0.35 * borne(ouvre, 0, 1), 7);
      for (let i = 0; i < 7; i++) {
        const u = entre(-54, 58, i / 6),
          l = (1.4 + 3 * hasard(i, 2)) * borne(ouvre, 0, 1.6),
          [x, y] = P(u, 0),
          bas = 175;
        poly(
          '#e09a58',
          [x - l, y, x + l, y, x + (x - X) * 0.5 + l * 3, y + bas, x + (x - X) * 0.5 - l * 3, y + bas],
          0.1 * borne(ouvre, 0, 1),
        );
      }
    });
    /* la fente, puis ses branches : une ligne de lumière, plus large au milieu */
    const lezarde = (L, f, e) => {
      const n = L.length / 2 - 1,
        A = [],
        B = [];
      for (let i = 0; i <= n; i++) {
        const q = i / n;
        if (q > f + 0.001) break;
        const w = e * Math.max(0, 1 - Math.abs(q * 2 - 1) ** 2 * 0.8) * (1 - 0.6 * (q > f - 0.2 ? 1 : 0));
        A.push(...P(L[i * 2], L[i * 2 + 1] - w));
        B.unshift(...P(L[i * 2], L[i * 2 + 1] + w));
      }
      if (A.length < 4) return;
      poly('#e8a058', [...A, ...B]);
      if (e > 1)
        poly('#ffe2a8', [...A.map((v, i) => (i % 2 ? v + e * 0.35 : v)), ...B.map((v, i) => (i % 2 ? v - e * 0.35 : v))]);
    };
    lezarde(FENTE, 1, 0.5 + 3.2 * ouvre);
    for (const [q, ...L] of BRANCHES) lezarde(L, doux(t, q, q + 0.35), 0.4 + 1.8 * ouvre * doux(t, q, CEDE));
    /* des miettes, d'abord ; puis les pavés, qui grandissent en tombant */
    for (let i = 0; i < 26; i++) {
      const d = 0.25 + 1.4 * hasard(i, 12),
        q = t - d;
      if (q < 0) continue;
      const [x, y] = P(entre(-58, 60, hasard(i, 13)), 0),
        s = 0.5 + 0.9 * hasard(i, 14);
      poly('#8a7088', [x - s, y + 170 * q * q, x, y + 170 * q * q - s, x + s, y + 170 * q * q, x + 0.3 * s, y + 170 * q * q + s]);
    }
    for (let i = 0; i < 6; i++) {
      const u = [-30, 22, -4, 44, -50, 6][i],
        v = [2, -5, 6, 6, -4, -9][i],
        q = Math.max(0, chute - 0.04 * i),
        g = 1 + 26 * q * q,
        [x, y] = P(u * (1 + 3 * q), v * (1 + 2 * q)),
        a = (hasard(i, 21) - 0.5) * 5 * q,
        [c, s] = [Math.cos(a), Math.sin(a)],
        L = [-9, -5, 6, -6, 11, 2, 4, 7, -8, 5].map((z, k) => z * (0.85 + 0.3 * hasard(i, k + 30)) * g),
        p = L.map((_, k) => (k % 2 ? y + 80 * q * q + L[k - 1] * s + L[k] * c : x + L[k] * c - L[k + 1] * s));
      if (!q) continue;
      poly(melange('#4a3c56', '#0a0a18', borne(q * 1.7, 0, 1)), p);
      poly('#b98a7a', [p[0], p[1], p[2], p[3], p[2], p[3] + 1.2 * g * 0.5, p[0], p[1] + 1.2 * g * 0.5], borne(1 - q * 1.8, 0, 1));
    }
  },
};
