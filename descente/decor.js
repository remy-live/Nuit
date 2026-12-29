/* ═════════════ LA DESCENTE, CE QU'ON VOIT ═════════════
   Le paysage, la montagne et le phare viennent de la carte (monde/). Ici, ce que les hommes ont laissé sur la roche : l'échelle d'amarrage, le canot, le filet, le mât, l'épave ; et la lumière de la lanterne sur tout ça. */
import {
  T,
  TAU,
  borne,
  dans,
  doux,
  entre,
  halo,
  hasard,
  lumiere,
  melange,
  placer,
  poly,
  rect,
  rond,
  trait,
} from '../film/dessin.js';
import { phare, voilier } from '../film/phare.js';
import { NUIT, camera, carteDeLaLanterne, dansLImage, devantElle, horizon } from '../monde/paysage.js';
import { AXE, BORD, EPAVE, GLISSIERE, K, PARVIS, PLAN, X0, Y0, demiPhare, duPhare, surLEpave } from '../monde/plan.js';
import { ecorche } from '../phare/decor.js';
import { creux, eclaire, lueur, montagneDePres } from '../monde/roche.js';
import { viser } from '../monde/vue.js';
import { COQUE, ECHELLES, MAT, ROUF, VOILE } from './choses.js';

/* ── LE CADRE ── où l'on est décide de quelle distance on regarde : [x0, y0, x1, y1, hauteur du cadre] */
const CADRES = [
  [62, 60, 470, 250, 210], // devant le phare
  [470, 200, 600, 300, 240], // au bord du vide
  [540, 290, 660, 560, 270], // pendue à la falaise
  [320, 560, 660, 730, 150], // la grotte
  [300, 690, 730, 1125, 260], // le toboggan
  [700, 1080, 830, 1290, 230],
  [740, 1230, 1000, 1540, 280], // le contrepoids
  [860, 1440, 1160, 1600, 210],
  [1130, 1560, 1520, 1900, 330], // la voile
  [1480, 1840, 1660, 2260, 340], // la poupe, et la lagune dessous
  [1640, 2150, 2140, 2400, 230],
];
export function cadrer(e) {
  return (r, P, m, k) => {
    let vh = 200;
    for (const [x0, y0, x1, y1, h] of CADRES) if (P.x >= x0 && P.x <= x1 && P.y >= y0 && P.y <= y1) vh = h;
    const vite = borne((Math.hypot(P.vx, P.vy) - 120) / 220, 0, 1);
    vh = Math.max(vh * (1 + 0.35 * vite), e.large || 0);
    const w = (vh * r.vw0) / r.vh0,
      tombe = borne(P.vy / 300, 0, 1);
    viser(r, k, {
      x: P.x + P.f * w * 0.07 + P.vx * 0.12 + (e.vague ? 34 : 0),
      y: P.y - vh * entre(e.vague ? 0.2 : 0.12, -0.02, tombe) - 14 + (P.mode === 'echelle' || P.mode === 'corde' ? vh * 0.12 : 0),
      vh,
      vif: entre(0.05, 0.12, vite),
    });
  };
}

/* ── LES CHOSES DES HOMMES ── */
const c = (couleur, l, x, y) => eclaire(couleur, lueur(l, x, y));
function echelleDeFer(q, l, t, corde) {
  const n = Math.round((q.y1 - q.y0) / 6.5),
    [A, B] = corde ? ['#a8834c', '#8d6f4a'] : ['#7d4a3c', '#54303a'],
    bouge = y => (corde ? Math.sin(t * 0.8 + y * 0.01) * 1.6 * ((y - q.y0) / (q.y1 - q.y0)) : 0);
  for (let i = 0; i <= n; i++) {
    const y = q.y0 - 4 + ((q.y1 - q.y0 + 4) * i) / n,
      x = q.x + bouge(y),
      z = q.y0 - 4 + ((q.y1 - q.y0 + 4) * (i + 1)) / n,
      u = q.x + bouge(z);
    trait(c(B, l, x, y), x - 4.6, y + 2, 0.55, x + 4.6, y + 2, 0.55);
    if (i < n) for (const s of [-1, 1]) trait(c(A, l, x, y), x + s * 4.6, y, 0.75, u + s * 4.6, z, 0.75);
  }
  if (!corde) for (const s of [-1, 1]) trait(c(A, l, q.x, q.y0), q.x + s * 4.6, q.y0 - 3, 0.7, q.x + s * 4.6 - 6, q.y0 - 9, 0.7);
}
/* le filet de pêche : des mailles en losange, des flotteurs */
function filet(q, l, t) {
  const h = 9,
    n = Math.round((q.y1 - q.y0) / h),
    P = (i, j) => {
      const k = j / n;
      return [q.x - 11 + i * 5.5 + Math.sin(t * 0.7 + j * 0.5) * 1.2 * k + Math.sin(i * 2 + j) * 0.6, q.y0 - 2 + j * h];
    };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < 4; i++) {
      const [a, b, d, f] = [P(i, j), P(i + 1, j + 1), P(i + 1, j), P(i, j + 1)],
        k = c('#8fa08a', l, a[0], a[1]);
      trait(k, ...a, 0.32, ...b, 0.32);
      trait(k, ...d, 0.32, ...f, 0.32);
    }
  for (let i = 0; i < 5; i++) {
    const [x, y] = P(i % 5, 0);
    rond(c(i % 2 ? '#d9683f' : '#e0b05a', l, x, y), x, y - 1, 1.8, 1.8, 1, 8);
  }
}
/* un fanal de bateau, sur sa potence : du laiton, une flamme à l'abri du verre */
export const fanal = t => g => {
  const avant = T.g,
    { x, y } = t;
  T.g = g;
  trait('#54303a', x - 9, y + 30, 0.9, x - 8, y - 11, 0.8);
  trait('#54303a', x - 8.4, y - 10.6, 0.7, x + 0.4, y - 11, 0.6);
  trait('#7d5a2c', x, y - 11, 0.4, x, y - 7, 0.4);
  poly('#c9954a', [x - 2.4, y - 5, x, y - 7.6, x + 2.4, y - 5]);
  rect(t.feu ? '#ffb454' : '#22344c', x - 2.2, y - 5, 4.4, 7);
  if (t.feu) {
    const w = Math.sin(x + performance.now() * 0.012) * 0.3;
    poly('#fff0b8', [x - 1.1, y + 1.6, x - 0.9 + w, y - 1.4, x + w, y - 3.6, x + 0.9 + w, y - 1.2, x + 1.1, y + 1.6]);
    lumiere(() => halo('#ffb454', x, y - 1, 26, 0.5, 5));
  }
  for (const u of [-2.4, 0, 2.4]) trait('#7d5a2c', x + u, y - 5, 0.25, x + u, y + 2, 0.25);
  rect('#c9954a', x - 2.8, y + 1.8, 5.6, 1.5);
  T.g = avant;
};
/* le canot, pendu par le nez */
export function canot(g, b, l) {
  const avant = T.g;
  T.g = g;
  placer(b.x, b.y, 1, b.a, () => {
    const [w, h] = [b.w / 2, b.h / 2],
      C = q => c(q, l, b.x, b.y);
    poly(C('#241b33'), [-w * 0.9, -h * 0.7, 0, -h - 3, w, -h * 0.6, w, h * 0.86, w * 0.5, h, -w * 0.7, h, -w, h * 0.8]);
    poly(C('#b4523f'), [w * 0.15, -h * 0.98, w, -h * 0.6, w, h * 0.86, w * 0.5, h, w * 0.2, h]);
    poly(C('#e0c9a8'), [w * 0.62, -h * 0.76, w, -h * 0.6, w, h * 0.86, w * 0.72, h * 0.94]);
    poly(C('#5a3f38'), [-w * 0.8, -h * 0.62, -w * 0.05, -h * 0.92, 0, h * 0.94, -w * 0.66, h * 0.92, -w * 0.88, h * 0.74]);
    for (const v of [-0.36, 0.08, 0.5])
      poly(C('#8d6a4a'), [-w * 0.86, h * v, 0, h * v - 1.6, 0, h * v + 2, -w * 0.86, h * v + 3]);
    trait(C('#c98e5a'), -w * 0.4, -h * 0.4, 0.7, -w * 0.3, h * 0.8, 0.7);
  });
  T.g = avant;
}
/* le mât d'un grand voilier, coincé en travers ; les poulies pendent à des cordages */
function mat(l) {
  const { y, x0, x1, a, b } = MAT,
    v = y - 16;
  trait(c('#4a3040', l, x0, v), x0 - 30, v + 5, 3.4, x1 + 20, v - 7, 2.4);
  for (let i = 0; i < 9; i++) {
    const u = x0 - 26 + i * 28;
    trait(c('#7a5648', l, u, v), u, v + 3.6 - i * 1.28, 1, u + 26, v + 2.4 - i * 1.28, 0.9);
  }
  for (const u of [a + 7, b - 7]) {
    trait(c('#a8834c', l, u, y), u, v - 4, 1.1, u, y - 6, 1);
    poly(c('#5a3f38', l, u, y), [u - 4, y - 8, u + 4, y - 8, u + 5.4, y + 2, u, y + 8, u - 5.4, y + 2]);
    rond(c('#c9954a', l, u, y), u, y, 4.6, 4.6, 1, 12);
    rond(c('#7d5a2c', l, u, y), u, y, 1.5, 1.5, 1, 8);
  }
  for (const u of [a + 7, b - 7, x1 + 8])
    for (const s of [-1, 1]) trait(c('#a8834c', l, u, v), u + s * 1.6, v - 6, 0.7, u + s * 1.6, v + 2, 0.7);
}
/* l'épave : le voilier du film ; de près, ses planches, sa toile, son rouf */
function epave(oe) {
  voilier(oe, EPAVE.x, EPAVE.y, EPAVE.z, { h: NUIT, nuit: 0.82, taille: EPAVE.taille, couche: EPAVE.couche, feu: 0.9 });
}
function epaveDePres(l, t, a) {
  if (a <= 0) return;
  const [vx, vy, wx, wy, zx, zy] = VOILE,
    S = (u, v) => surLEpave([u, v]),
    F = (q, p, k = 1) => {
      const s = surLEpave(p);
      poly(c(q, l, s[0], s[1]), s, a * k);
    };
  /* la toile : des laizes cousues, chacune prend la lune autrement */
  for (let i = 0; i < 7; i++) {
    const [p, q] = [i / 7, (i + 1) / 7],
      haut = k => [entre(vx, wx, k), entre(vy, wy, k)],
      bas = k => [entre(vx, wx, k), entre(zy, wy, k)];
    for (let j = 0; j < 4; j++) {
      const P = (k, n) => {
        const [A, B] = [haut(k), bas(k)];
        return [A[0], entre(A[1], B[1], n / 4)];
      };
      F(['#8a5f86', '#7d5279', '#946a8c', '#754a72'][(i * 3 + j) % 4], [...P(p, j), ...P(q, j), ...P(q, j + 1), ...P(p, j + 1)]);
    }
  }
  F('#d8b9c4', [vx, vy, wx, wy, wx, wy + 0.09, vx, vy + 0.12]);
  /* les bordés de la coque, le rouf et sa fenêtre, le bastingage */
  for (let i = 0; i < 4; i++) {
    const k = i / 4;
    F(['#5a3350', '#4d2b48', '#633a58', '#452742'][i], [
      entre(-9, -7.6, k),
      entre(-2.6, 0.8, k),
      entre(9.4, 7, k),
      entre(-3.4, 1.2, k),
      entre(9.4, 7, k + 0.25),
      entre(-3.4, 1.2, k + 0.25),
      entre(-9, -7.6, k + 0.25),
      entre(-2.6, 0.8, k + 0.25),
    ]);
  }
  F('#c9a08a', [-9, -2.6, 9.4, -3.4, 9.34, -3.22, -8.96, -2.42]);
  F('#7a4a5c', ROUF);
  F('#a06a72', [4.8, -4.7, 8.2, -4.85, 8.2, -4.62, 4.8, -4.48]);
  F('#ffcf86', [5.7, -4.2, 6.7, -4.24, 6.7, -3.62, 5.7, -3.58], 0.9);
}
/* la lanterne éclaire ce qui est peint : elle en ravive la couleur, sans la voiler */
function lampe(l, t, a) {
  if (l.lum < 0.02) return;
  const { g } = T;
  g.save();
  g.globalCompositeOperation = 'color-dodge';
  for (const [R, v] of [
    [120, 0.1],
    [84, 0.13],
    [52, 0.16],
    [28, 0.16],
  ]) {
    const p = [],
      f = l.lum * a * (0.97 + 0.03 * Math.sin(t * 13 + R));
    for (let i = 0; i < 11; i++) p.push(l.x + Math.cos((i / 11) * TAU + R) * R, l.y + Math.sin((i / 11) * TAU + R) * R);
    poly([255 * v * f, 176 * v * f, 92 * v * f], p);
  }
  g.restore();
}
/* des filets d'eau courent encore dans le toboggan */
function ruisseau(r, l, t) {
  const G = GLISSIERE;
  for (let i = 0; i + 3 < G.length; i += 2) {
    const [x, y, u, v] = G.slice(i, i + 4);
    if (Math.max(y, v) < r.cy || Math.min(y, v) > r.cy + r.vh) continue;
    trait(c('#5f93a6', l, x, y), x, y, 1.1, u, v, 1.1, 0.75);
    for (let k = 0; k < 3; k++) {
      const q = (t * 1.7 + k / 3 + i * 0.37) % 1,
        z = Math.min(1, q + 0.2);
      trait('#d6eef0', entre(x, u, q), entre(y, v, q) - 0.4, 0.5, entre(x, u, z), entre(y, v, z) - 0.4, 0.1, 0.6);
    }
  }
}

/* ce que la lanterne éclaire, devant le phare : ses murs, le palier, l'escalier */
const FACADE = [
  ...duPhare([-6.4, -2.6, -5.8, -9, -4.7, -9, -4, -18, 4, -18, 4.7, -9, 5.8, -9]),
  X0 + demiPhare((PARVIS.y - Y0) / K) * K,
  PARVIS.y,
  PARVIS.x1,
  PARVIS.y,
  ...BORD.slice(0, 2),
  334,
  196,
  270,
  180,
];
/* ── derrière elle ── */
export function derriere(e, r, m) {
  const t = m.t,
    l = m.lampe;
  T.nuit = 0;
  horizon(r, t);
  creux(r, l);
}
/* ── la roche, devant l'eau qu'elle retient, et tout ce qui tient à elle ── */
export function roches(e, r, m) {
  const t = m.t,
    l = m.lampe;
  montagneDePres(r, l, t);
  dansLImage(r, () => {
    const oe = camera(r);
    phare(oe, AXE, PLAN, { h: NUIT, nuit: 0.82, allume: 0, hublot: 0.8, t, sansRoche: 1, ouverte: e.porte > 0.5 });
    epave(oe);
  });
  epaveDePres(l, t, borne((1500 - r.vh) / 600, 0, 1));
  ruisseau(r, l, t);
  if (l.y < 330) dans(FACADE, () => lampe(l, t, 1));
  else if (l.x > 1130 && l.y < 2300)
    dans(surLEpave([...VOILE.slice(0, 4), 9.4, -3.4, 7, 1.2, 4, 2.6, -5, 2.6, -7.6, 0.8, -9, -2.6]), () => lampe(l, t, 1));
  const vu = (x0, y0, x1, y1) => x1 > r.cx && x0 < r.cx + r.vw && y1 > r.cy && y0 < r.cy + r.vh;
  const [amarrage, peche, poupe] = ECHELLES;
  if (vu(amarrage.x - 20, amarrage.y0 - 20, amarrage.x + 20, amarrage.y1)) echelleDeFer(amarrage, l, t, 0);
  if (vu(peche.x - 20, peche.y0, peche.x + 20, peche.y1)) filet(peche, l, t);
  if (vu(poupe.x - 20, poupe.y0, poupe.x + 20, poupe.y1)) echelleDeFer(poupe, l, t, 1);
  if (vu(MAT.x0 - 40, MAT.y - 40, MAT.x1 + 40, MAT.y + 20)) mat(l);
  devantElle(r, t);
  if (r.vh > 700) {
    if (e.phare) ouvrir(e.phare, r, t, borne((r.vh - 1300) / 900, 0, 1));
    carteDeLaLanterne(r, l);
  }
}
/* de loin, le mur du phare s'efface de haut en bas : on voit les pièces à leur place */
function ouvrir({ e, P }, r, t, k) {
  if (k <= 0) return;
  dans([-60, -700, 300, -700, 300, entre(-640, 240, k), -60, entre(-640, 240, k)], () => ecorche(e, r, t, P.cire));
}
export function devant(e, r, m) {
  const l = m.lampe;
  if (l.lum > 0.02) lumiere(() => halo('#ffb454', l.x, l.y, 40, 0.26 * l.lum, 5));
}
/* de quelle lumière elle est éclairée : la lune, bleue et faible ; la lanterne, quand elle est près. Par paliers, pour que sa tête ne soit pas repeinte à chaque image. */
const tons = new Map();
export function teinte(m) {
  return (x, y) => {
    const l = m.lampe,
      k = Math.round(6 * l.lum * borne(1.15 - Math.hypot(l.x - x, l.y - y) / 95, 0, 1)) / 6;
    let f = tons.get(k);
    if (!f) {
      const L = [0.5, 0.56, 0.82].map((v, i) => entre(v, [1, 0.95, 0.88][i], k)),
        vus = new Map();
      f = q => {
        let v = vus.get(q);
        if (!v) {
          const n = parseInt(q.length === 4 ? [...q.slice(1)].map(z => z + z).join('') : q.slice(1), 16);
          v =
            '#' +
            [n >> 16, (n >> 8) & 255, n & 255]
              .map((z, i) =>
                Math.round(z * L[i])
                  .toString(16)
                  .padStart(2, '0'),
              )
              .join('');
          vus.set(q, v);
        }
        return v;
      };
      tons.set(k, f);
    }
    return f;
  };
}
