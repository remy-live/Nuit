/* 2. LE CIMETIÈRE DES BATEAUX. Tous ceux qui n'avaient plus de lumière pour rentrer. On passe dans les côtes de l'un, à l'ombre du ventre d'un autre. */
import { hasard } from '../film/dessin.js';
import { PLAN, relief } from '../monde/plan.js';
import { BOIS, ancre, coque, corde, espar, feu, filet, flaque } from './choses.js';
import { algue, chemin, etoile } from './plat.js';
import { promenade } from './promenade.js';
import { objet } from './volume.js';

const X = 310,
  y = (x, z) => relief(x, z);
/* le grand : trois mâts, il n'a pas fini de tomber */
const GRAND = { L: 27, l: 7.4, h: 7.2, gite: 0.24, tangage: 0.05, cap: 0.1 };
export const grand = (x, z, o = {}) =>
  objet(z, v => {
    const { P, pose } = coque(v, {
      ...GRAND,
      ...o,
      ...{ x, z, y: y(x, z) - 1.1 },
      chateau: 2.1,
      tons: ['#a8705a', '#8f4f4c', '#7a4350', '#5f3c56', '#4b3352', '#3a2848'],
      breches: [
        [-1, 0.33, 0.52, 0.3, 0.84],
        [-1, 0.72, 0.8, 0.46, 0.8],
      ],
      pont: 1,
      n: 28,
      m: 12,
    });
    /* une préceinte claire, d'un bout à l'autre, et ses sabords, dont quelques-uns pendent */
    for (let i = 0; i < 28; i++) {
      const [a, b] = [i / 28, (i + 1) / 28];
      if (a < 0.3 || a > 0.54)
        v.face('#c08a68', [P(a, 0.235, -1.012), P(b, 0.235, -1.012), P(b, 0.262, -1.012), P(a, 0.262, -1.012)], { avant: 0.16 });
    }
    for (let i = 0; i < 9; i++) {
      const u = 0.1 + i * 0.088;
      if (u > 0.3 && u < 0.55) continue;
      v.face('#1c1228', [P(u, 0.3, -1.01), P(u + 0.03, 0.3, -1.01), P(u + 0.03, 0.39, -1.01), P(u, 0.39, -1.01)], {
        avant: 0.15,
      });
      if (i % 3)
        v.face('#a8604e', [P(u, 0.285, -1.02), P(u + 0.03, 0.285, -1.02), P(u + 0.031, 0.25, -1.16), P(u - 0.001, 0.25, -1.16)], {
          avant: 0.3,
        });
    }
    /* les fenêtres du château : quelqu'un y a laissé une lampe */
    for (let i = 0; i < 4; i++) {
      const u = 0.05 + i * 0.045;
      v.face('#ffc070', [P(u, 0.07, -1.01), P(u + 0.024, 0.07, -1.01), P(u + 0.024, 0.15, -1.01), P(u, 0.15, -1.01)], {
        avant: 0.15,
        nu: i === 1 ? 1 : 0,
      });
    }
    for (const [u, H, r] of [
      [-6, 13, 0.34],
      [1.4, 16, 0.4],
      [7.4, 11, 0.32],
    ]) {
      espar(v, pose([u, 6, 0]), pose([u + 0.4, 6 + H, 0]), r);
      for (const [k, w] of [
        [0.52, 0.42],
        [0.8, 0.28],
      ]) {
        const p = -0.12 * u;
        espar(v, pose([u - H * w * 0.4, 6 + H * k - p, -H * w * 0.5]), pose([u + H * w * 0.4, 6 + H * k + p, H * w * 0.5]), 0.15);
      }
      /* les haubans, et ce qui reste de toile */
      for (const s of [-1, 1])
        for (const e of [-1.2, 0, 1.2]) v.fil('#6b5866', pose([u, 6 + H * 0.8, 0]), pose([u + e, 6.6, s * 3.2]), 0.03);
      v.face('#a98fae', [
        pose([u - H * 0.15, 6 + H * 0.5, -H * 0.2]),
        pose([u + H * 0.14, 6 + H * 0.52, H * 0.16]),
        pose([u + H * 0.1, 6 + H * 0.3, H * 0.1]),
        pose([u, 6 + H * 0.2, 0]),
        pose([u - H * 0.1, 6 + H * 0.33, -H * 0.13]),
      ]);
    }
    espar(v, pose([12.6, 6.8, 0]), pose([19, 9.6, 0]), 0.26);
  });
/* celui qu'elle traverse : il ne reste que ses côtes. Moitié derrière elle, moitié devant */
const COTES = {
  x: X + 12.4,
  y: y(X + 12, PLAN) - 0.5,
  z: PLAN,
  L: 12.6,
  l: 5.4,
  h: 4.6,
  gite: 0.03,
  nue: 1,
  n: 13,
  tons: [BOIS],
};
const cotes = (z, s) =>
  objet(z, v => {
    coque(v, { ...COTES, bords: [s], cle: s + 4, casse: s < 0 ? 0.72 : 0.12 }); // devant elle, presque tout est cassé : on la voit
  });
/* un chalutier, sur le flanc */
export const chalutier = (x, z, o = {}) =>
  objet(z, v => {
    const { pose } = coque(v, {
      ...{ x, z, y: y(x, z) - 0.35 },
      L: 9.4,
      l: 3.4,
      h: 2.8,
      gite: -0.32,
      cap: -0.22,
      tangage: 0.05,
      tons: ['#e0c4a0', '#3d7488', '#356478', '#c0513f', '#8f3c3c'],
      pont: 1,
      n: 16,
      m: 7,
      ...o,
    });
    v.caisson('#d8b48c', -2.6, 2.4, -0.95, 0.4, 4.5, 0.95, pose, { dessus: '#b0503f' });
    for (const u of [-2, -0.9]) v.caisson('#203248', u, 3.3, -1, u + 0.75, 4.05, -0.9, pose, { avant: 0.2 });
    v.caisson('#c8553f', -3, 4.5, -1.2, 0.8, 4.68, 1.2, pose);
    espar(v, pose([1.6, 2.4, 0]), pose([1.7, 8, 0]), 0.12);
    espar(v, pose([1.6, 3.6, 0]), pose([4.6, 6.6, 0]), 0.08);
    v.fil('#6b5866', pose([1.7, 7.9, 0]), pose([4.7, 2.9, 0]), 0.02);
    v.fil('#6b5866', pose([1.7, 7.9, 0]), pose([-4.4, 2.8, 0]), 0.02);
    filet(v, pose([1.7, 7, 0.2]), pose([4.6, 6.4, 0.2]), pose([4.9, 2.9, -1]), pose([2.2, 2.6, -1]), 8, 9);
  });
/* la chaîne de l'ancre, à moitié sous le sable */
const chaine = objet(PLAN + 1.4, v => {
  chemin(26, u => {
    const a = X + 1.6 + u * 7.4,
      c = PLAN + 1.2 + Math.sin(u * 5) * 0.5,
      b = y(a, c) + 0.05 + 0.1 * Math.max(0, Math.sin(u * 9)) + 1.6 * Math.max(0, 0.12 - u) * 6;
    v.boite((u * 26) % 2 < 1 ? '#6f5058' : '#59424e', a - 0.15, b, c - 0.06, a + 0.15, b + 0.09, c + 0.06);
  });
});
export const epaves = promenade({
  nom: 'Le cimetière des bateaux',
  mot: 'Tous ceux qui n’avaient plus de lumière pour rentrer.',
  x: X,
  large: 34,
  vh: [250],
  choses: [
    grand(X + 12, 133),
    chalutier(X + 27, 123.6),
    cotes(PLAN + 1.9, 1),
    cotes(PLAN - 0.6, -1),
    ancre(X + 1.6, PLAN + 1.2, 3.1, 0.42),
    chaine,
    flaque(X + 19.4, 121.5, 3.2, 1.2, 3),
    flaque(X + 7, 125, 5, 1.6, 8),
    flaque(X + 24, 115.6, 2.4, 0.7, 5),
    feu(X + 25.3, y(X + 25.3, 122) + 0.3, 122),
    corde([X + 6.4, y(X + 6, PLAN) + 3.9, PLAN + 2.6], [X + 1.6, y(X + 1, PLAN) + 3.2, PLAN + 1.4], 0.7),
    ...Array.from({ length: 7 }, (_, i) => algue(X + 4 + i * 3.4, 128.4 - 2 * hasard(i, 2), 2 + hasard(i, 3) * 1.4)),
    etoile(X + 9, 116.4, 0.18),
    etoile(X + 21, 119.2, 0.2, '#c0668a'),
  ],
});
