/* 4. LE JARDIN DE CORAIL. Le seul endroit où le fond de la mer a des couleurs ; mais il faut une lumière pour les voir. */
import { TAU, entre, hasard, melange } from '../film/dessin.js';
import { PLAN, relief } from '../monde/plan.js';
import { algue, chemin, etoile, flaque, pres, rides } from './choses.js';
import { promenade } from './promenade.js';
import { objet } from './volume.js';

const X = 280,
  y = (x, z) => relief(x, z);
/* une gorgone : un éventail de branches, toutes dans le même plan */
const gorgone = (x, z, h, c, cle = 1) =>
  objet(z, (v, t) => {
    const pousse = (p, a, L, r, n) => {
      const b = a + Math.sin(t * 0.6 + p[1] * 2 + cle) * 0.02,
        q = [p[0] + Math.sin(b) * L, p[1] + Math.cos(b) * L, z + 0.1 * Math.sin(L * 40 + cle)];
      v.fil(melange(c, '#ffffff', 0.05 * (5 - n)), p, q, r);
      if (!n) return;
      const s = Math.round(q[0] * 31 + q[1] * 17);
      for (const e of hasard(s, cle) < 0.45 ? [-0.55, 0, 0.5] : [-0.36, 0.42])
        pousse(q, a + e * (0.7 + 0.6 * hasard(s, cle + 3)), L * 0.78, r * 0.72, n - 1);
    };
    pousse([x, y(x, z) - 0.1, z], 0, h * 0.28, h * 0.026, 5);
  });
/* des éponges en tuyaux */
const eponges = (x, z, s, c, cle = 1) =>
  objet(z, v => {
    for (let i = 0; i < 6; i++) {
      const [a, b] = [x + (hasard(i, cle) - 0.5) * 1.5 * s, z + (hasard(i, cle + 1) - 0.5) * 0.9 * s],
        h = s * (0.7 + 1.5 * hasard(i, cle + 2)),
        r = s * (0.17 + 0.1 * hasard(i, cle + 3)),
        p = (hasard(i, cle + 4) - 0.5) * 0.4,
        haut = [a + p * h, y(a, b) + h, b];
      v.tube(c, [[a, y(a, b) - 0.1, b], [a + p * h * 0.4, y(a, b) + h * 0.5, b], haut], k => r * (0.8 + 0.35 * k), { cotes: 7 });
      v.face(
        '#3a1c30',
        chemin(7, u => [haut[0] + Math.cos(u * TAU) * r * 0.85, haut[1] + 0.02, b + Math.sin(u * TAU) * r * 0.85]),
        { avant: 0.1 },
      );
    }
  });
/* une anémone : fermée comme un poing dans le noir, ouverte dans la lumière */
const anemone = (x, z, s, c) => ({
  z,
  dessin(oe, l, t) {
    const k = pres(l, x, y(x, z), z, 5);
    objet(z, v => {
      const b = y(x, z);
      v.pierre(melange(c, '#2a1838', 0.4), x, b - 0.1, z, 0.42 * s, 0.6 * s, 0.42 * s, { cotes: 8, etages: 2, bosse: 0.05 });
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * TAU + 0.2,
          r = i % 2 ? 1 : 0.72,
          e = entre(0.16, 1.05, k) * r,
          w = Math.sin(t * 1.3 + i) * 0.08;
        v.tube(
          melange(c, '#ffe9d0', 0.12 + 0.34 * (i % 3) * 0.5),
          [0, 0.5, 1].map(u => [
            x + Math.cos(a) * s * (0.24 + e * u) + w * u,
            b + s * (0.45 + (0.75 - 0.2 * k) * Math.sin(u * entre(1.5, 2.3, k))),
            z + Math.sin(a) * s * (0.24 + e * u * 0.7),
          ]),
          u => 0.055 * s * (1 - 0.4 * u),
          { cotes: 4 },
        );
      }
    }).dessin(oe, l, t);
  },
});
/* un corail en boule, un oursin */
const boule = (x, z, r, c, cle = 1) =>
  objet(z, v => v.pierre(c, x, y(x, z) - 0.15, z, r, r * 0.95, r, { cotes: 10, etages: 4, bosse: 0.09, clair: 0.16, cle }));
const oursin = (x, z, r) =>
  objet(z, v => {
    const b = y(x, z) + r * 0.7;
    v.pierre('#4a2a52', x, b - r * 0.7, z, r * 0.7, r, r * 0.7, { cotes: 8, etages: 3, bosse: 0.05 });
    for (let i = 0; i < 26; i++) {
      const [a, e] = [i * 2.4, Math.acos(1 - (i / 26) * 1.3)];
      v.fil(
        '#8a5a8c',
        [x, b, z],
        [x + Math.sin(e) * Math.cos(a) * r * 1.8, b + Math.cos(e) * r * 1.8, z + Math.sin(e) * Math.sin(a) * r * 1.2],
        r * 0.045,
      );
    }
  });
/* un bénitier, entrouvert : quelque chose brille dedans */
const benitier = (x, z, s) =>
  objet(z, (v, t) => {
    const b = y(x, z) - 0.15,
      n = 9,
      bord = (u, haut) => {
        const a = (u - 0.5) * 2.7,
          f = 1 + 0.11 * (Math.round(u * n * 2) % 2 ? 1 : -1);
        return haut
          ? [x + Math.sin(a) * s * f, b + s * (0.42 + 0.95 * Math.cos(a) * f * 0.8), z + s * 0.5 - s * 0.34 * Math.cos(a)]
          : [x + Math.sin(a) * s * f, b + s * 0.3 + s * 0.05 * f, z - s * 0.75 * Math.cos(a) * f];
      },
      U = Array.from({ length: n * 2 + 1 }, (_, i) => i / (n * 2)),
      pivot = [x, b + s * 0.26, z + s * 0.56];
    for (let i = 1; i < U.length; i++) {
      const c = i % 2 ? '#d8c4c8' : '#b398ac';
      v.face(i % 2 ? '#8a5f8a' : '#7a4f7c', [pivot, bord(U[i - 1], 1), bord(U[i], 1)]);
      v.face(c, [
        bord(U[i - 1], 0),
        bord(U[i], 0),
        [entre(bord(U[i], 0)[0], x, 0.45), b - 0.1, z - s * 0.1],
        [entre(bord(U[i - 1], 0)[0], x, 0.45), b - 0.1, z - s * 0.1],
      ]);
      v.face(i % 2 ? '#4c8a94' : '#3a7484', [pivot, bord(U[i - 1], 0), bord(U[i], 0)], { avant: -0.1 });
    }
    v.pierre('#fff2d8', x, b + s * 0.3, z - s * 0.12, s * 0.17, s * 0.2, s * 0.17, {
      cotes: 9,
      etages: 3,
      bosse: 0,
      nu: 1,
      avant: 0.6,
    });
    void t;
  });
/* la grande conque : plus haute qu'elle. On pourrait y entrer */
const conque = (x, z, s) =>
  objet(z, v => {
    const b = y(x, z),
      N = 30,
      tours = 5,
      /* son axe, de la pointe (en haut, à gauche) à la bouche */
      axe = k => [x + s * entre(-1.75, 0.95, k), b + s * entre(1.72, 0.62, k), z + s * entre(0.3, -0.1, k)],
      gonfle = k => s * 0.98 * k ** 1.25 * (0.84 + 0.2 * Math.abs(Math.sin(k ** 0.8 * tours * Math.PI)));
    for (let i = 0; i < N; i++) {
      const [p, q] = [i / N, (i + 1) / N],
        creux = Math.abs(Math.sin(((p + q) / 2) ** 0.8 * tours * Math.PI));
      v.tube(creux < 0.45 ? '#8f5a68' : i % 2 ? '#dcb094' : '#cf9a86', [axe(p), axe(q)], k => gonfle(k ? q : p) + 0.01, {
        cotes: 12,
      });
    }
    /* la bouche, sa lèvre retroussée, et le noir dedans */
    const o = axe(1),
      R = gonfle(1),
      bouche = (r, dx) =>
        chemin(13, u => [
          o[0] + dx * s + Math.cos(u * TAU) * r * R * 0.62,
          o[1] - 0.04 * s + Math.sin(u * TAU) * r * R * 0.98,
          o[2] - R * 0.55 - dx * s * 0.4,
        ]);
    v.face('#f0c8a8', bouche(1.12, 0.06), { avant: 2.4 });
    v.face('#c07078', bouche(0.96, 0.1), { avant: 2.6 });
    v.face('#5a2848', bouche(0.74, 0.14), { avant: 2.8 });
    v.face('#24102c', bouche(0.5, 0.18), { avant: 3 });
  });
const recif = (x, z, r, h, cle) =>
  objet(z, v => v.pierre('#6a4a68', x, y(x, z) - 0.5, z, r, h, r * 0.6, { cotes: 10, etages: 4, cle, clair: 0.14 }));
const [C1, C2, C3, C4, C5] = ['#e0654a', '#e89a4e', '#d25c8a', '#4aa0a0', '#a070c0'];
export const jardin = promenade({
  nom: 'Le jardin de corail',
  mot: 'Il faut une lumière pour qu’il ait des couleurs.',
  x: X,
  large: 30,
  vh: 236,
  choses: [
    rides(119, 130, 0.6),
    recif(X + 2, 131, 6, 4.6, 2),
    recif(X + 13, 135, 7, 6, 5),
    recif(X + 26, 131, 6.4, 5, 8),
    conque(X + 20.6, 123.6, 2.3),
    ...Array.from({ length: 13 }, (_, i) =>
      gorgone(X - 2 + i * 2.8, 127.4 - 2.4 * hasard(i, 3), 2.2 + 2 * hasard(i, 4), [C3, C1, C5, C2][i % 4], i),
    ),
    ...[1.6, 7, 12.6, 25.6].map((u, i) =>
      eponges(X + u, 121.8 + hasard(i, 7), 0.9 + 0.3 * hasard(i, 8), [C2, C4, C3, C2][i], i + 2),
    ),
    ...[4.4, 9.8, 15.8, 23.4, 28].map((u, i) =>
      boule(X + u, 120.6 + 1.6 * hasard(i, 9), 0.5 + 0.4 * hasard(i, 2), [C1, C5, C2, C3, C4][i], i),
    ),
    ...[3, 8.4, 11, 17.4, 24.4, 27].map((u, i) =>
      anemone(X + u, 119.2 + 0.9 * hasard(i, 5), 0.6 + 0.25 * hasard(i, 6), [C3, C2, C4, C1, C5, C2][i]),
    ),
    benitier(X + 14, 121, 1.15),
    flaque(X + 6, 123.5, 3, 1, 3),
    flaque(X + 18.4, 119.8, 1.8, 0.6, 6),
    gorgone(X + 0.6, 115.2, 2, C1, 40),
    gorgone(X + 13.4, 114.8, 1.8, C3, 43),
    boule(X + 5.6, 115.3, 0.55, C2, 12),
    boule(X + 21, 115, 0.6, C5, 14),
    anemone(X + 9.4, 115.7, 0.5, C1),
    oursin(X + 11.8, 119, 0.24),
    oursin(X + 22, 116.7, 0.26),
    oursin(X + 6.6, 116.6, 0.2),
    algue(X + 18, 114.9, 2.2),
    etoile(X + 2.4, 116.6, 0.2),
    etoile(X + 16, 116.5, 0.2, '#e0a05a'),
    etoile(X + 25, PLAN + 0.9, 0.22),
  ],
});
