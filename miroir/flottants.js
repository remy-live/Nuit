/* ═════════════ LE MIROIR, CE QUI BOUGE : SON DESSIN ═════════════
   Comme ce qui barre la route (obstacles.js) : x de côté, y en hauteur, z en profondeur depuis le chemin. avant : ce qui passe devant elle ; sinon, le reste.
   Où ils en sont : mobiles.js. Ce qu'ils mesurent : plan.js. */
import { entre, hasard, melange } from '../film/dessin.js';
import { FANIONS } from './fete.js';
import { autrement, barque } from './obstacles.js';
import { BATEAU, LANTERNE, PASSERELLE, PONT, TONNEAU } from './plan.js';

const { sin, cos, max, min, floor, PI } = Math;
/* un anneau de n points ; le premier à gauche, puis il passe devant */
const anneau = (r, y, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = -PI / 2 + (i / n) * 2 * PI;
    return [r * sin(a), y, -r * cos(a)];
  });

/* ── la grande lanterne ── la même que celles qui montent dans le ciel, mais on y tient debout. h : la hauteur de sa nacelle ; feu : sa flamme gronde ; libre : plus d'amarre ; battre : l'heure de la fête */
const TOILE = [
    [5.2, 1.35],
    [6, 1.9],
    [9.4, 3.1],
    [11.6, 2.2],
  ], // la hauteur de chaque cercle au-dessus de la nacelle, et son rayon
  PANS = ['#e07f4c', '#ec9458', '#f4a865', '#ef9a5b'],
  [L, BORD, FLANC] = [LANTERNE.demi, 1.05, 0.85]; // la nacelle : sa demi-largeur, la hauteur de son bord, sa demi-profondeur
const flamme = (h, k) => [
  [-0.62 * k, h + 6.05],
  [0.62 * k, h + 6.05],
  [0.95 * k, h + 6.05 + 1.5 * k],
  [0, h + 6.05 + 3.2 * k],
  [-0.95 * k, h + 6.05 + 1.5 * k],
];
export function grandeLanterne(v, { h, avant, feu, libre, battre }) {
  const noeud = (x, z) => [x * 0.95, h + TOILE[0][0] + 0.05, z * 0.95],
    panier = (z, ton, clair) => {
      v.face(ton, [
        [-L * 0.86, h, z * 0.86],
        [-L, h + BORD, z],
        [L, h + BORD, z],
        [L * 0.86, h, z * 0.86],
      ]);
      for (const k of [0.3, 0.62]) {
        const e = entre(0.86, 1, k);
        v.fil(clair, [-L * e, h + k * BORD, z * e], [L * e, h + k * BORD, z * e], 0.022);
      }
      v.fil('#d9a878', [-L - 0.05, h + BORD, z], [L + 0.05, h + BORD, z], 0.045);
    };
  if (avant) {
    for (const x of [-L, L]) v.fil('#8b6250', [x, h + BORD, -FLANC], noeud(x, -FLANC), 0.012);
    panier(-FLANC, '#a5745c', '#c4906e');
    FANIONS.forEach((c, i) => {
      const x = -L + 0.25 + i * 0.5,
        y = h + BORD - 0.03;
      v.face(c, [
        [x - 0.17, y, -FLANC - 0.02],
        [x + 0.17, y, -FLANC - 0.02],
        [x + 0.05 * sin(3 * battre + i), y - 0.39, -FLANC - 0.02],
      ]);
    });
    return;
  }
  /* la toile, pan par pan, du haut vers la flamme ; on ne voit que les quatre qui sont devant */
  for (let q = TOILE.length - 2; q >= 0; q--) {
    const [A, B] = [TOILE[q], TOILE[q + 1]].map(([y, r]) => anneau(r, h + y, 8));
    PANS.forEach((c, i) =>
      v.face([melange(c, '#ffe9b0', 0.55), melange(c, '#ffd890', 0.25), melange(c, '#b8584a', 0.22)][q], [
        A[i],
        B[i],
        B[i + 1],
        A[i + 1],
      ]),
    );
  }
  /* la flamme, vue au travers */
  const k = 1 + 0.16 * feu + 0.05 * sin(battre * 9) * feu;
  v.face(
    '#ffe6a8',
    flamme(h, k).map(([x, y]) => [x, y, -2.1]),
    0.5,
  );
  v.face(
    '#fff3cf',
    flamme(h, 0.55 * k).map(([x, y]) => [x, y, -2.1]),
    0.75,
  );
  v.fil('#8a4a3c', [-TOILE[0][1], h + TOILE[0][0], 0], [TOILE[0][1], h + TOILE[0][0], 0], 0.06);
  v.feu('#ffb060', [0, h + 7.4, 0], 9 + 2 * feu, 0.5, 7);
  v.feu('#ffb060', [0, h + 4.6, 0], 4 + 1.5 * feu, 0.4, 6);
  for (const x of [-L, L]) v.fil('#6b4a44', [x, h + BORD, FLANC], noeud(x, FLANC), 0.01);
  panier(FLANC, '#6f4a44', '#8b6250');
  v.face('#8b6250', [
    [-L * 0.86, h + 0.02, FLANC * 0.86],
    [L * 0.86, h + 0.02, FLANC * 0.86],
    [L * 0.86, h + 0.02, -FLANC * 0.86],
    [-L * 0.86, h + 0.02, -FLANC * 0.86],
  ]);
  /* la barre qui commande le feu, pendue à ses deux chaînettes ; quand on la tire, elle descend */
  const y = h + LANTERNE.flamme - 0.14 * sin(PI * min(1, feu * 1.6));
  for (const x of [-0.7, 0.7]) v.fil('#c9986c', [x, h + TOILE[0][0], 0], [x, y, 0], 0.008);
  v.fil('#ffd684', [-0.85, y, 0], [0.85, y, 0], 0.028);
}
/* son amarre, d'un anneau posé dans l'eau à la nacelle : ce qui n'est pas tendu est lové par terre. Elle reste là quand la lanterne est partie */
export function amarre(v, { h, libre }) {
  const reste = libre ? 1 : max(0.12, 1 - h / LANTERNE.haut);
  for (const [r, x] of [
    [0.62, 0.1],
    [0.5, -0.06],
    [0.38, 0.04],
  ]) {
    const A = anneau(r * (0.45 + 0.55 * reste), 0.03, 10);
    for (let i = 1; i < A.length; i++)
      v.fil('#b98a62', [A[i - 1][0] + x, 0.03, A[i - 1][2]], [A[i][0] + x, 0.03, A[i][2]], 0.014);
  }
  v.face('#3a3a5a', [
    [-0.26, 0, 0],
    [-0.15, 0.2, 0.1],
    [0.15, 0.2, 0.1],
    [0.26, 0, 0],
  ]);
  if (!libre) v.fil('#c9986c', [0, 0.18, 0], [0, h, 0], 0.014);
}

/* ── le tonneau ── haut : ce qui en sort de ce côté ; neuf : chez les navires */
const DOUVES = {
  neuf: [['#8d5058', '#a9665a', '#c48a68', '#b67a60', '#a9665a'], '#e2b184', '#d8a27c', '#c08a6c'],
  vieux: [['#4d3350', '#623c50', '#7d5660', '#6e4a57', '#623c50'], '#3f3a56', '#8a6a74', '#74566a'],
};
export function tonneau(v, { haut, neuf }) {
  const { rayon, long } = TONNEAU,
    [douves, fer, dessus, creux] = DOUVES[neuf ? 'neuf' : 'vieux'],
    N = 10,
    r = y => rayon * (0.84 + 0.16 * sin((PI * (haut - y)) / long)), // il est ventru
    C = [0, 0.25, 0.5, 0.75, 1].map(k => anneau(r(k * haut), k * haut, N));
  douves.forEach((c, i) => v.face(c, [...C.map(A => A[i]), ...C.map(A => A[i + 1]).reverse()]));
  for (const d of [0.16, 0.62, long - 0.62, long - 0.16]) {
    const y = haut - d;
    if (y < 0.08) continue;
    const [A, B] = [y + 0.07, y - 0.07].map(q => anneau(r(y) + 0.015, q, N));
    douves.forEach((_, i) => v.face(melange(fer, '#1a1630', [0.45, 0.2, 0, 0.1, 0.3][i]), [A[i], A[i + 1], B[i + 1], B[i]]));
  }
  v.face(dessus, anneau(r(haut) - 0.02, haut, N).slice(0, N));
  v.face(creux, anneau(r(haut) - 0.15, haut - 0.03, N).slice(0, N));
}

/* ── la jetée ── de x = -long à 0. Ses planches sont vieilles, sa bitte est au bout qui regarde la route. Basse, elle n'a pas besoin d'écharpes */
const PLANCHES = ['#7d5f6b', '#725563', '#886974', '#6a4f60'];
export function jetee(v, { long, haut, bitte }, avant) {
  const Z = 1.15,
    k = Math.round(long / 1.8),
    pieux = Array.from({ length: k + 1 }, (_, i) => -long + 0.3 + (i * (long - 0.6)) / k);
  if (avant) {
    v.face('#4d3350', [
      [-long, haut - 0.24, -Z],
      [-long, haut, -Z],
      [0, haut, -Z],
      [0, haut - 0.24, -Z],
    ]);
    v.fil('#9a7680', [-long, haut, -Z], [0, haut, -Z], 0.02);
    for (const x of pieux) v.barre('#3f2d4e', '#7a5a68', [x, -0.1, -Z], [x + 0.06, haut - 0.1, -Z], 0.14);
    if (haut > 1) {
      v.fil('#4d3350', [pieux[0], 0.2, -Z], [pieux[1], haut - 0.3, -Z], 0.05);
      v.fil('#4d3350', [pieux[k - 1], haut - 0.3, -Z], [pieux[k], 0.2, -Z], 0.05);
    }
    return;
  }
  for (const x of pieux) v.barre('#3f2d4e', '#6f5060', [x, -0.1, Z * 0.8], [x, haut - 0.15, Z * 0.8], 0.12);
  const n = Math.round(long * 2.5),
    l = long / n;
  for (let i = 0; i < n; i++) {
    const x = -long + i * l;
    v.face(PLANCHES[floor(hasard(i, 3) * 4)], [
      [x, haut, Z],
      [x + l * 0.9, haut, Z],
      [x + l * 0.9, haut, -Z],
      [x, haut, -Z],
    ]);
  }
  const [a, b] = [bitte.bord + bitte.large / 2 - long, haut + bitte.haut];
  v.barre('#3a2f4c', '#6a5570', [a, haut, 0], [a, b - 0.06, 0], 0.13);
  v.barre('#3a2f4c', '#7d6680', [a, b - 0.1, 0], [a, b, 0], 0.19);
}

/* ── les deux échelles de corde ── elles pendent du bout des passerelles, de chaque bord de la poupe. echelles : plan.js */
export function echelles(v, L) {
  for (const { x, haut, bas } of L) {
    const s = Math.sign(x),
      { de, a } = PASSERELLE;
    v.face('#8d5058', [
      [s * de, PONT - 0.16, -0.35],
      [s * a, PONT - 0.16, -0.35],
      [s * a, PONT, -0.35],
      [s * de, PONT, -0.35],
    ]);
    v.face('#c48a68', [
      [s * de, PONT, -0.35],
      [s * a, PONT, -0.35],
      [s * a, PONT, 0.45],
      [s * de, PONT, 0.45],
    ]);
    v.barre('#6c4562', '#a9765c', [s * (de + 0.1), PONT - 1.3, 0.1], [s * (a - 0.2), PONT - 0.12, 0.1], 0.06);
    for (const z of [-0.3, 0.4])
      v.barre('#8d5058', '#c48a68', [s * (a - 0.04), PONT, z], [s * (a - 0.04), PONT + PASSERELLE.garde, z], 0.045);
    v.fil('#d9b48c', [s * (a - 0.04), PONT + PASSERELLE.garde - 0.05, 0.4], [s * de, PONT + PASSERELLE.garde - 0.05, 0.4], 0.018);
    for (const c of [-0.24, 0.24]) v.fil('#d9b48c', [x + c, haut, -0.1], [x + c, bas - 0.1, -0.1], 0.016);
    for (let y = bas; y < haut - 0.1; y += 0.28) v.fil('#b08a68', [x - 0.28, y, -0.1], [x + 0.28, y, -0.1], 0.018);
  }
}

/* ── la barque ── la même que celle du sable, mais elle flotte : un peu enfoncée, son fanal à l'avant. neuve : chez les navires ; ici, elle est vieille, et rien n'y brûle */
export function flottante(v, { avant, neuve }) {
  const w = autrement(v, {
    ou: ([x, y, z]) => [x, max(0, y - BATEAU.tire), z],
    ton: c => (neuve ? c : melange(c, '#4d4659', 0.5)),
  });
  barque(w, { avant, neuve: 1 });
  if (avant) return;
  w.barre('#4a3450', '#8a6058', [1.5, 1.2, 0.3], [1.5, 2.95, 0.3], 0.045);
  w.barre('#4a3450', '#8a6058', [1.5, 2.9, 0.3], [1.02, 2.8, 0.3], 0.03);
  v.face(neuve ? '#ffdf9c' : '#3a3350', [
    [0.9, 2.15, 0.3],
    [0.86, 2.52, 0.3],
    [1.05, 2.68, 0.3],
    [1.24, 2.52, 0.3],
    [1.2, 2.15, 0.3],
  ]);
  if (neuve) v.feu('#ffb060', [1.05, 2.35, 0.3], 3.2, 0.5, 6);
}
