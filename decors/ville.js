/* ═════════════ BÂTIR ═════════════ de quoi faire un port : des murs de quai, ce qui y pend, des tonneaux, des casiers. (Les maisons, elles, sont peintes à plat : toile.js.) Tout a passé des siècles sous l'eau : il en reste une ligne verte sur les murs. */
import { TAU, entre, hasard, melange } from '../film/dessin.js';
import { ALGUES, chemin } from './plat.js';
import { objet } from './volume.js';

const PIERRE = '#77657c';
export const JOINT = '#241c36';
const VASE = '#34504e';
/* la trace de la mer : sous cette hauteur, les murs ont verdi */
const verdi = (c, y, o) => melange(c, VASE, 0.62 * Math.max(0, Math.min(1, 1 - (y - o.y) / (o.maree ?? 2.6))));

/* un mur de pierres : ses rangs sont de travers, son pied est vert */
export const mur = (v, x0, x1, y0, y1, z, o = {}) => {
  const m = Math.max(1, Math.round((y1 - y0) / (o.rang || 0.5)));
  for (let j = 0; j < m; j++) {
    const [a, b] = [entre(y0, y1, j / m), entre(y0, y1, (j + 1) / m)];
    v.pan(
      verdi(o.c || PIERRE, (a + b) / 2, { y: y0, ...o }),
      [x0, a, z],
      [x1, a, z],
      [x1, b, z],
      [x0, b, z],
      Math.max(1, Math.round((x1 - x0) / (o.long || 0.85))),
      1,
      {
        joint: JOINT,
        grain: o.grain ?? 0.07,
        travers: 0.4,
        droit: 1,
        cle: j * 7 + (o.cle || 0),
        avant: o.avant,
      },
    );
  }
};
/* des algues qui pendent d'un rebord : de fines lanières, par touffes */
export const pendre = (v, x0, x1, y, z, n, l = 0.6, cle = 1) => {
  const L = new Map(); // par paquets de quelques mètres, couleur par couleur
  for (let i = 0; i < n * 3; i++) {
    const x = entre(x0, x1, (Math.floor(i / 3) + 0.5 + (hasard(i, cle) - 0.5) * 0.7) / n),
      h = l * (0.25 + 1.1 * hasard(i, cle + 1) ** 1.5),
      w = 0.022 + 0.02 * hasard(i, cle + 2),
      p = 0.05 * (hasard(i, cle + 3) - 0.5);
    const q = Math.floor((x - x0) / 4) * ALGUES.length + (i % ALGUES.length);
    if (!L.has(q)) L.set(q, []);
    L.get(q).push([
      [x - w, y, z],
      [x + w, y, z],
      [x + w * 1.2 + p, y - h * 0.6, z],
      [x + p * 2, y - h, z],
      [x - w * 0.8 + p, y - h * 0.55, z],
    ]);
  }
  for (const [q, P] of L) v.faces(ALGUES[q % ALGUES.length], P, { avant: 0.12 });
};
/* un tonneau, une caisse, un casier à homards */
export const tonneau = (x, y, z, r = 0.34, c = '#8a5f4c') =>
  objet(z, v => {
    v.tube(
      c,
      [0, 0.25, 0.5, 0.75, 1].map(u => [x, y + u * r * 2.7, z]),
      u => r * (0.8 + 0.24 * Math.sin(u * Math.PI)),
      { cotes: 9 },
    );
    for (const u of [0.2, 0.8])
      v.tube(
        '#4a3c50',
        [
          [x, y + u * r * 2.7 - 0.03, z],
          [x, y + u * r * 2.7 + 0.03, z],
        ],
        r * (0.8 + 0.24 * Math.sin(u * Math.PI)) + 0.015,
        { cotes: 9, avant: 0.05 },
      );
    v.face(
      melange(c, '#0b0718', 0.3),
      chemin(8, u => [x + Math.cos(u * TAU) * r * 0.78, y + r * 2.7, z + Math.sin(u * TAU) * r * 0.78]),
      { avant: 0.05 },
    );
  });
export const casier = (x, y, z, l = 0.8) =>
  objet(z, v => {
    const n = 5;
    for (let i = 0; i <= n; i++) {
      const a = x + (i / n - 0.5) * l;
      v.tube(
        '#8f7a58',
        chemin(6, u => [a, y + Math.sin(u * Math.PI) * l * 0.5, z + Math.cos(u * Math.PI) * l * 0.32]),
        0.02,
        { cotes: 3 },
      );
    }
    for (const u of [0.05, 0.3, 0.5, 0.7])
      v.fil(
        '#6f5a48',
        [x - l / 2, y + Math.sin(u * Math.PI) * l * 0.5, z - Math.cos(u * Math.PI) * l * 0.32],
        [x + l / 2, y + Math.sin(u * Math.PI) * l * 0.5, z - Math.cos(u * Math.PI) * l * 0.32],
        0.018,
      );
  });
