/* ═════════════ VU DE DESSOUS ═════════════ Mêmes règles que le film : une fonction du temps, sans mémoire. */
import { mainAPlat } from '../film/doriane.js';
import { T, TAU, borne, dans, doux, entre, halo, hasard, lumiere, melange, placer, poly, rect, rvb } from '../film/dessin.js';
import { souple } from '../marin/marin.js';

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

/* ── LA TRAPPE ── le haut du grand puits, vu d'en bas. Des planches, et la nuit entre elles. Quelqu'un marche dessus ; une main prend le bord, tire la trappe ; une casquette se penche. Puis notre lumière monte jusqu'à lui, et il n'y a plus que la pluie. */
const dansLeNoir = c =>
  '#' +
  rvb(melange(c, '#2a1c34', 0.45))
    .map(v => Math.round(v).toString(16).padStart(2, '0'))
    .join('');
const NUIT_DU_CIEL = ['#0d1836', '#16274c', '#20365f'],
  SOMBRE = '#0c0e20',
  PAS_LOURDS = [0.45, 0.95, 1.4],
  TIRE = [1.75, 2.35, 2.95]; // il s'y reprend à trois fois
/* sa tête et ses épaules, penchées sur le trou : le menton en 0 */
const BUSTE = [
    [-36, 40],
    [-33, 20],
    [-22, 9],
    [-9, 5],
    [-9.6, -4],
    [-10, -14],
    [10, -14],
    [9.6, -4],
    [9, 5],
    [22, 9],
    [33, 20],
    [36, 40],
  ],
  BARBE = [
    [-10, -7],
    [-8.6, 1.6],
    [-4, 5.6],
    [0, 6.6],
    [4, 5.6],
    [8.6, 1.6],
    [10, -7],
  ],
  COIFFE = [
    [-12.4, -13.5],
    [-17.4, -19],
    [-17, -24],
    [-10, -29],
    [0, -30.6],
    [10, -29],
    [17, -24],
    [17.4, -19],
    [12.4, -13.5],
    [8, -10],
    [0, -8.4],
    [-8, -10],
  ];
/* le trou est rond : douze pans, comme le puits */
const PANS = 12,
  rayon = (k, i) => [Math.cos(((i + 0.5) / PANS) * TAU) * 44 * k, Math.sin(((i + 0.5) / PANS) * TAU) * 38 * k];
export const LA_TRAPPE = {
  net: 1,
  duree: 5.7,
  bruits: [
    ...PAS_LOURDS.map(t => [t, 'choc', 0.3, 'bois']),
    ...TIRE.map((t, i) => [t, 'choc', 0.35 + 0.1 * i, 'bois']),
    [TIRE[2] + 0.45, 'choc', 0.6, 'pierre'],
    [4.35, 'choc', 0.25, 'pierre'],
  ],
  dessine(t) {
    const { W } = T,
      [X, Y] = [W * 0.5, 92],
      z = 1.42 + 0.03 * t + 0.28 * doux(t, 1.6, 3.6),
      P = (u, v) => [X + u * z, Y + v * z],
      trou = k => Array.from({ length: PANS }, (_, i) => P(...rayon(k, i))).flat(),
      /* de combien la trappe a glissé */
      tire = TIRE.reduce((s, q, i) => s + [15, 30, 62][i] * doux(t, q, q + 0.5) ** 0.7, 0),
      part = doux(t, 4.15, 4.55), // la lumière l'a touché
      monte = doux(t, 3.2, 4.3);
    rect('#0a0b18', -10, -10, W + 20, 220);
    /* les parois, en pierres, qui viennent vers nous : la lanterne prend le bas, le haut reste dans le noir */
    for (let i = 7; i >= 0; i--) {
      const [a, b] = [1.05 + 0.2 * (i + 1) ** 1.45, 1.05 + 0.2 * i ** 1.45],
        clair = 0.1 + 0.62 * (i / 7) ** 0.8 + 0.03 * Math.sin(t * 5 + i),
        n = PANS * 2,
        coin = (k, q) => {
          const e = q / 2,
            f = Math.floor(e),
            [x0, y0] = rayon(k, f),
            [x1, y1] = rayon(k, f + 1);
          return P(entre(x0, x1, e - f), entre(y0, y1, e - f));
        };
      /* une assise, d'un seul ton ; et quelques pierres qui s'en détachent à peine */
      const anneau = k => Array.from({ length: PANS }, (_, q) => P(...rayon(k, q))).flat();
      poly(melange('#12142a', '#7e5a68', borne(clair * 0.86, 0, 1)), anneau(b));
      for (let j = 0; j < n; j++) {
        if (hasard(i * 9 + j, 5) < 0.35) continue;
        const q = j + (i % 2) * 0.5,
          f = 0.86 + 0.22 * Math.sin((q / n) * TAU - 0.6) + 0.12 * hasard(i * 9 + j, 4);
        poly(
          melange('#12142a', '#86606c', borne(clair * f, 0, 1)),
          [...coin(a + 0.03, q + 0.04), ...coin(a + 0.03, q + 0.96), ...coin(b - 0.02, q + 0.96), ...coin(b - 0.02, q + 0.04)],
          0.75,
        );
      }
    }
    /* le ciel, au bout */
    dans(trou(1), () => {
      NUIT_DU_CIEL.forEach((c, i) => poly(c, [...P(-60, -40 + i * 21), ...P(60, -34 + i * 21), ...P(60, 60), ...P(-60, 60)]));
      for (let i = 0; i < 9; i++) {
        const [x, y] = P(entre(-44, 44, hasard(i, 51)), entre(-29, 12, hasard(i, 52)));
        poly('#cfdcf0', [x - 0.5, y, x, y - 0.7, x + 0.5, y, x, y + 0.7], 0.5 + 0.4 * hasard(i, 53));
      }
      /* un pignon dépasse ; une fenêtre y est noire */
      poly('#1b1c3a', [...P(-60, -40), ...P(-20, -40), ...P(-33, -15), ...P(-60, 8)]);
      poly('#2a2b52', [...P(-20, -40), ...P(-33, -15), ...P(-60, 8), ...P(-60, 11), ...P(-31, -13), ...P(-16, -40)]);
      /* la pluie tombe vers nous */
      for (let i = 0; i < 26; i++) {
        const q = (t * 1.5 + hasard(i, 61)) % 1,
          a = hasard(i, 62) * TAU,
          r = 4 + 74 * q * q,
          l = 0.8 + 7 * q * q,
          [c, s] = [Math.cos(a), Math.sin(a) * 0.72],
          [x, y] = P(c * r, s * r),
          [u, v] = P(c * (r + l), s * (r + l));
        poly(
          '#a9c4dc',
          [x - s * 0.3, y + c * 0.3, u - s * 0.7, v + c * 0.7, u + s * 0.7, v - c * 0.7, x + s * 0.3, y - c * 0.3],
          0.35 + 0.4 * q,
        );
      }
      /* lui : il arrive par la droite, se penche, et s'en va d'un coup */
      const vient = doux(t, 2.7, 3.45),
        [x, y] = P(entre(90, 13, vient) + 120 * part, entre(-10, 4, vient) - 14 * part);
      placer(x, y, 1.02 * z, entre(0.5, 0.16, vient) + 0.35 * part, () => {
        poly(SOMBRE, souple(BUSTE));
        poly(SOMBRE, souple(COIFFE));
        /* la flamme lui prend la barbe, la visière et le col : on n'en verra pas plus */
        const k = 0.8 * monte * (1 - part);
        poly('#6b4246', souple(BARBE), k);
        poly(
          '#b8704a',
          souple([
            [-8.6, 1.6],
            [-4, 5.6],
            [0, 6.6],
            [4, 5.6],
            [8.6, 1.6],
            [4, 3.6],
            [0, 4.6],
            [-4, 3.6],
          ]),
          k,
        );
        poly(
          '#b8704a',
          souple([
            [-12, -13],
            [-8, -9.8],
            [0, -8.2],
            [8, -9.8],
            [12, -13],
            [8, -11.4],
            [0, -10],
            [-8, -11.4],
          ]),
          k,
        );
        poly('#6b4246', [-31, 22, -20, 11.6, -9, 7.6, -10, 10.5, -20, 15, -29, 25], k);
      });
    });
    /* la trappe : cinq planches et deux traverses. Le bois est près de nous : la lanterne l'éclaire bien. */
    const glisse = v => [v[0] - tire, v[1] + tire * 0.045],
      G = (u, v) => P(...glisse([u, v])),
      bois = i => melange('#5a3c3c', '#a8705a', 0.35 + 0.4 * hasard(i, 71));
    dans(trou(1.05), () => {
      /* la nuit passe entre les planches, sauf là où il a les pieds */
      poly('#7f9fcc', [...G(-49, -33), ...G(49, -33), ...G(49, 33), ...G(-49, 33)], 0.85);
      for (const [i, q] of PAS_LOURDS.entries()) {
        const k = doux(t, q - 0.1, q) * (1 - doux(t, q + 0.45, q + 0.7)),
          u = 40 - i * 27;
        if (k > 0 && tire < 1)
          poly(
            '#0c0e20',
            [
              ...G(u - 9, -14 + 12 * (i % 2)),
              ...G(u + 9, -16 + 12 * (i % 2)),
              ...G(u + 9, 6 + 12 * (i % 2)),
              ...G(u - 9, 7 + 12 * (i % 2)),
            ],
            k,
          );
      }
      for (let i = 0; i < 5; i++) {
        const v0 = -33 + i * 13.2,
          v1 = v0 + 12.2 - 0.5 * hasard(i, 72);
        poly(bois(i), [...G(-49, v0), ...G(49, v0 + 0.3), ...G(49, v1 + 0.2), ...G(-49, v1)]);
        poly('#7c5048', [...G(-49, v1 - 2), ...G(49, v1 - 1.7), ...G(49, v1 + 0.2), ...G(-49, v1)], 0.8);
        for (let j = 0; j < 3; j++) {
          const u = entre(-42, 40, hasard(i * 3 + j, 73));
          poly(
            '#5a3838',
            [
              ...G(u, v0 + 3 + 4 * hasard(j, i)),
              ...G(u + 11, v0 + 3.6 + 4 * hasard(j, i)),
              ...G(u + 1, v0 + 4.2 + 4 * hasard(j, i)),
            ],
            0.7,
          );
        }
      }
      for (const u of [-34, 26]) {
        poly('#8a5a4c', [...G(u, -33), ...G(u + 9, -33), ...G(u + 9, 33), ...G(u, 33)]);
        poly('#5c3a3a', [...G(u + 7, -33), ...G(u + 9, -33), ...G(u + 9, 33), ...G(u + 7, 33)]);
        for (let i = 0; i < 5; i++)
          poly('#3a2834', [
            ...G(u + 3, -28 + i * 13.2),
            ...G(u + 5, -28 + i * 13.2),
            ...G(u + 5, -26 + i * 13.2),
            ...G(u + 3, -26 + i * 13.2),
          ]);
      }
    });
    /* sa main, sur le bord : elle se referme dessous, et tire ; puis elle se retire */
    const tient = doux(t, 1.42, 1.66),
      lache = doux(t, 3.12, 3.5);
    if (tient > 0 && lache < 1)
      dans(trou(1), () => {
        const [x, y] = G(entre(74, 48.6, tient) + tire * lache + 60 * lache, 3 - 12 * lache);
        placer(x, y, z, 0, () => {
          mainAPlat(4, 0, 0.92, { serre: 1, tenue: 'chemise', a: -Math.PI / 2, soleil: [-0.2, -0.7, 0.6], teinte: dansLeNoir });
          poly('#171a36', [15, -11, 74, -30, 78, 20, 15.6, 11]);
          poly('#2a2e55', [12.6, -11.4, 21, -13, 21.8, 12.6, 13.2, 11.2]);
          for (const v of [-5, 4.6]) poly('#8a6a4a', [16, v - 1.3, 18.6, v - 1.3, 18.6, v + 1.3, 16, v + 1.3]);
        });
      });
    /* notre lumière monte par le trou */
    lumiere(() => {
      halo('#e09050', X, 215, 150, 0.32 + 0.05 * Math.sin(t * 4.3), 7);
      halo('#e09050', X, Y, 60, 0.12 * monte, 5);
    });
  },
};
