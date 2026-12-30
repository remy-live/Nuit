/* ═════════════ LA MER REVENUE ═════════════ ce qu'on en voit, en pixels de la carte. Dessus, c'est celle du paysage (monde/sable.js), la même que dans le film ; dessous, des bandes, comme le ciel. Et le rayon qui l'appelle. */
import { dans, doux, entre, halo, hasard, lumiere, melange, poly, rond } from '../film/dessin.js';
import { solDuFond } from '../monde/plan.js';
import { BENITIER } from './choses.js';

/* de la surface au fond : à quelle profondeur commence chaque bande, et sa couleur */
const BANDES = [
  [0, '#5fb4c0'],
  [46, '#4298b0'],
  [150, '#327ea2'],
  [330, '#286694'],
  [570, '#235284'],
  [850, '#214174'],
  [1150, '#203466'],
  [1420, '#1e2a58'],
];
const large = (r, m = 30) => [r.cx - m, r.cx + r.vw + m, r.cy - m, r.cy + r.vh + m];
/* une ligne d'eau : la surface (i = 0), ou la frontière de deux bandes */
const ligne = (y, i, t, x0, x1, n = 22) =>
  Array.from({ length: n + 1 }, (_, j) => {
    const x = entre(x0, x1, j / n),
      a = i ? 7 + i * 2.5 : 3;
    return [
      x,
      y + a * Math.sin(x * (0.017 - i * 0.0011) + t * (0.7 - i * 0.05) + i * 2) + a * 0.5 * Math.sin(x * 0.041 - t * 0.5 + i),
    ];
  });
/* sa crête : une ligne claire, là où elle touche l'air, pas dans la roche */
function crete(y, t, x0, x1) {
  const P = ligne(y, 0, t, x0, x1, 90);
  for (let i = 1; i < P.length; i++) {
    const [[a, b], [c, d]] = [P[i - 1], P[i]];
    if (solDuFond((a + c) / 2) > y) poly('#d8f6ea', [a, b - 1.2, c + 0.3, d - 1.2, c + 0.3, d + 1, a, b + 1], 0.75);
  }
}
/* dessous : de la surface au fond, jusqu'à perte de vue. C'est le rayon qui l'éclaire : quand il meurt, elle redevient noire. */
export function mer(r, { y, feu }, t) {
  const [x0, x1, y0, y1] = large(r);
  BANDES.forEach(([d, c], i) => {
    if (y + d > y1 + 30 || y + (BANDES[i + 1]?.[0] ?? 9e3) < y0 - 30) return;
    /* jusqu'à la bande suivante, et un peu dessous : elle ondule */
    const bas = Math.min(Math.max(y1, y + d), i < BANDES.length - 1 ? y + BANDES[i + 1][0] + 40 : 1e5);
    poly(melange(c, '#0f1f3a', 0.62 * (1 - feu)), [...ligne(y + d, i, t, x0, x1).flat(), x1, bas, x0, bas]);
  });
  /* la lune, à travers toute cette eau : de longs rais, qui bougent à peine */
  for (let i = Math.floor(x0 / 150) - 3; i < x1 / 150 + 1; i++) {
    const h = hasard(i, 5),
      x = i * 150 + 60 * h + 14 * Math.sin(t * 0.23 + i),
      l = 16 + 34 * hasard(i, 6),
      L = 620 + 500 * hasard(i, 7),
      haut = y + 4;
    for (let j = 0; j < 4; j++) {
      const [a, b] = [j / 4, (j + 1) / 4],
        ou = u => x + u * L * 0.34,
        w = u => l * (1 + u * 1.5);
      if (haut + b * L < y0 || haut + a * L > y1) continue;
      poly(
        '#bfeee4',
        [ou(a) - w(a), haut + a * L, ou(a) + w(a), haut + a * L, ou(b) + w(b), haut + b * L, ou(b) - w(b), haut + b * L],
        0.085 * (0.3 + 0.7 * feu) * (1 - a) * (0.7 + 0.3 * Math.sin(t * 0.6 + i * 2)),
      );
    }
  }
}

/* ce qui est sous l'eau, et ce qui est dessus : on ne les peint pas du même œil. f(dessous) */
export function deuxEaux(r, y, t, f) {
  if (y == null) return f(0);
  const [x0, x1, y0, y1] = large(r),
    S = ligne(y, 0, t, x0, x1).flat();
  if (y > y0) dans([...S, x1, y0 - 40, x0, y0 - 40], () => f(0));
  if (y < y1) dans([...S, x1, y1 + 40, x0, y1 + 40], () => f(1));
}

/* ── LE RAYON ── de la perle jusqu'au ciel. Une lumière froide, que l'eau n'éteint pas. */
export function rayon(r, s, t) {
  const { feu } = s;
  if (feu < 0.01) return;
  const { x, y, perle } = BENITIER,
    pied = y - perle,
    haut = entre(pied, Math.min(r.cy, -900) - 60, s.rayon),
    bat = 0.93 + 0.07 * Math.sin(t * 2.3);
  lumiere(() => {
    for (const [a, b, c, k] of [
      [30, 0.05, '#5fc9c4', 0.16],
      [15, 0.03, '#a8ecd8', 0.24],
      [6, 0.014, '#fff4d2', 0.5],
      [2.2, 0.005, '#ffffff', 0.6],
    ]) {
      const w = u => a * (1 + 0.1 * Math.sin(t * 1.7 + a)) + (pied - u) * b;
      poly(
        c,
        [
          x - a * 0.4,
          pied,
          x + a * 0.4,
          pied,
          x + w(pied - 60),
          pied - 60,
          x + w(haut),
          haut,
          x - w(haut),
          haut,
          x - w(pied - 60),
          pied - 60,
        ],
        k * feu * bat,
      );
    }
    halo('#fff2cc', x, pied, 60, 0.7 * feu * bat, 6);
    halo('#8fe6da', x, pied, 210, 0.4 * feu * bat, 7);
  });
  /* des grains de lumière y montent */
  for (let i = 0; i < 46; i++) {
    const h = hasard(i, 91),
      H = 900,
      u = ((t * (60 + 70 * h) + h * 997) % H) + Math.floor((pied - r.cy - r.vh) / H) * H,
      v = pied - u - (r.cy + r.vh < pied - H ? H : 0),
      d = (hasard(i, 92) - 0.5) * (30 + (pied - v) * 0.05);
    if (v < haut || v > pied || v < r.cy || v > r.cy + r.vh) continue;
    rond('#fffbe8', x + d + 3 * Math.sin(t + i), v, 0.7 + h, 0.7 + h, (0.4 + 0.5 * h) * feu, 6);
  }
}

/* ── DEVANT TOUT ── un voile de cette mer, sa surface, et ce qui flotte dedans */
export function voile(r, s, t) {
  const { y } = s;
  if (y == null) return;
  const [x0, x1, y0, y1] = large(r, 0);
  if (y > y1 + 5) return;
  /* le voile vient à mesure qu'elle couvre le jardin : tant qu'elle est basse, on ne voit d'elle que sa crête */
  poly('#2f7fa0', [...ligne(Math.max(y, y0 - 10), 0, t, x0, x1).flat(), x1, y1, x0, y1], 0.2 * doux(BENITIER.y + 20 - y, 0, 120));
  if (y > y0 - 10) crete(y, t, x0, x1);
  const G = 46;
  for (let i = Math.floor(x0 / G); i <= x1 / G; i++)
    for (let j = Math.floor(y0 / G) - 1; j <= y1 / G + 1; j++) {
      const h = hasard(i, j + 700);
      if (h < 0.35) continue;
      const x = (i + hasard(i, j + 100)) * G + 5 * Math.sin(t * 0.7 + i),
        v = (j + ((hasard(i, j + 200) - t * 0.09 * (0.5 + h)) % 1)) * G,
        q = Math.max(0, Math.sin(t * (0.8 + h) + i * 3 + j));
      if (v > y + 4 && v < solDuFond(x))
        rond(h > 0.8 ? '#ffe6b0' : '#d2f4ea', x, v, 0.5 + 0.7 * h, 0.5 + 0.7 * h, 0.2 + 0.6 * q, 6);
    }
}
