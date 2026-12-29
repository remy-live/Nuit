/* 4. LA LAMPE. Une cage de verre taillé qui tourne autour d'une ampoule. Le filament tremble, il casse ; le verre tourne encore un peu, et s'arrête. */
import { ciel, etoiles } from '../ciel.js';
import { T, TAU, borne, doux, eclat, entre, halo, hasard, lumiere, melange, poly, rect, rond, trait } from '../dessin.js';
import { TABLEAUX, heureDuFilm } from '../film.js';
import { TOUR_LAMPE } from '../phare.js';
export const CASSE = 8.4; // l'instant où elle meurt
const HORIZON = 176; // la mer, dans l'image : l'œil est à cette hauteur-là
export const ALLURE = TAU / TOUR_LAMPE;
/* l'angle de l'optique : elle tourne, puis elle finit sur sa lancée */
export const angleOptique = t =>
  t < CASSE ? ALLURE * t : ALLURE * (CASSE + (4 / 3) * (1 - (1 - borne((t - CASSE) / 4, 0, 1)) ** 3));
/* ce que donne le filament : plein feu, puis il hésite, deux éclairs, plus rien */
export const filament = t => {
  if (t > CASSE) return 0;
  const p = doux(t, 5.6, CASSE);
  /* il hésite lentement : jamais plus de trois battements par seconde, pour ne blesser aucun œil */
  const n = Math.sin(t * 9.1) * 0.6 + Math.sin(t * 15.3 + 1) * 0.4 + Math.sin(t * 5.7) * 0.4;
  return borne(1 - p * (0.35 + 0.55 * Math.max(0, n)) + 0.9 * Math.exp(-(((t - CASSE + 0.12) / 0.07) ** 2)), 0.05, 1.7);
};

/* comment on la regarde. fuite : la perspective ; oeil : la hauteur de l'œil, celle de l'horizon. Dans le jeu, on est loin et à hauteur de visage, comme pour le reste de la pièce. */
export const DE_LOIN = { fuite: 0.0007, oeil: 26 };
export function optique(X, Y, s, t, l, { fuite, oeil: yeux }) {
  const N = 8,
    R = 40,
    H = 62,
    A = angleOptique(t) + 0.3,
    w = R * Math.tan(Math.PI / N) * 0.985,
    B = [9, 14, 18.5, 22.5, 26, 29.2, 32.2, 35, 37.6, 40];
  /* un point de l'espace : x sur le côté, v vers le bas, z vers nous. Ce qui est plus près est plus grand, et s'écarte de l'horizon. */
  const voir = (x, v, z) => {
      const p = 1 / (1 - Math.min(z * fuite, 0.86));
      return [X + x * s * p, Y + (yeux + (v - yeux) * p) * s];
    },
    /* un point (u, v) du panneau d'angle a */
    P = (a, u, v) => voir(Math.cos(a) * R - Math.sin(a) * u, v, Math.sin(a) * R + Math.cos(a) * u);
  const panneau = (a, devant) => {
    const face = Math.sin(a), // 1 : il nous regarde
      maitre = Math.abs(Math.round((a - A) / (Math.PI / 4)) % 4) === 0,
      jour = l * (0.35 + 0.65 * Math.max(0, devant ? face : -face * 0.6)),
      c = (k, m) =>
        melange(
          melange('#16243c', '#3f5f78', k * (devant ? 1 : 0.6)),
          melange('#c97a2e', '#fff0c0', borne(m, 0, 1)),
          borne(jour * (0.55 + 0.6 * k), 0, 1),
        ),
      al = devant ? 0.62 : 0.9;
    const rect4 = (u0, u1, v0, v1, q, a1) => poly(q, [...P(a, u0, v0), ...P(a, u1, v0), ...P(a, u1, v1), ...P(a, u0, v1)], a1);
    rect4(-w, w, -H, H, c(0.2, 0.2), al * 0.8);
    /* les prismes du haut et du bas : des lames couchées */
    for (let i = 0; i < 7; i++)
      for (const q of [-1, 1]) {
        const v = q * (B[9] + 2 + i * 3);
        rect4(-w, w, v, v + q * 2.3, c(0.35 + hasard(i, q + 3) * 0.4, 0.35), al);
        rect4(-w, w, v, v + q * 0.6, c(0.9, 0.7), al);
      }
    /* l'œil : des anneaux de verre autour d'une lentille */
    for (let i = B.length - 1; i >= 0; i--) {
      const r = B[i],
        n = 40,
        p = [];
      for (let k = 0; k < n; k++) {
        const u = Math.cos((k / n) * TAU) * r,
          v = Math.sin((k / n) * TAU) * r;
        p.push(...P(a, borne(u, -w, w), v));
      }
      poly(c(i % 2 ? 0.3 : 0.85, 1 - i * 0.07 + (maitre ? 0.25 : 0)), p, al);
    }
    const oeil = [];
    for (let k = 0; k < 30; k++) oeil.push(...P(a, Math.cos((k / 30) * TAU) * 6, Math.sin((k / 30) * TAU) * 6));
    poly(c(1, 1.2), oeil, 0.9);
    /* le reflet du ciel sur le verre, quand rien ne l'éclaire plus */
    if (devant && face > 0) rect4(-w * 0.5, -w * 0.1, -H, H, '#9fc4d6', 0.1 * face * (1 - Math.min(1, l)));
    /* les montants de bronze */
    for (const u of [-w, w]) {
      const [x0, y0] = P(a, u, -H - 1),
        [x1, y1] = P(a, u, H + 1);
      trait(
        melange('#2c2118', '#d9a04a', (0.25 + 0.4 * Math.max(0, face)) * (0.45 + 0.55 * Math.min(1, l))),
        x0,
        y0,
        1 * s,
        x1,
        y1,
        1 * s,
      );
    }
  };
  const L = [];
  for (let i = 0; i < N; i++) L.push(A + (i * TAU) / N);
  const cercle = (v, c, e) => {
    const p = [],
      n = 48;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * TAU;
      p.push(voir(Math.cos(a) * (R + 3.4), v, Math.sin(a) * (R + 3.4)));
    }
    for (let k = 0; k < n; k++) {
      const [a, b] = [p[k], p[k + 1]];
      poly(melange('#3a2a1a', c, 0.35 + 0.65 * Math.max(0, Math.cos((k / n) * TAU - 0.9)) * (0.4 + 0.6 * Math.min(1, l))), [
        a[0],
        a[1],
        b[0] + 0.1,
        b[1],
        b[0] + 0.1,
        b[1] + e * s,
        a[0],
        a[1] + e * s,
      ]);
    }
  };
  cercle(-H - 5, '#d9a04a', 4);
  for (const a of [...L].sort((a, b) => Math.sin(a) - Math.sin(b))) if (Math.sin(a) <= 0) panneau(a, false);
  /* l'ampoule */
  const am = melange('#2b3b50', '#fff3c8', Math.min(1, l));
  trait('#4a3a28', X, Y + 26 * s, 4 * s, X, Y + 12 * s, 3.4 * s);
  rond(am, X, Y - 2 * s, 8.5 * s, 11 * s, 0.9);
  rond(melange('#4d6478', '#ffffff', Math.min(1, l)), X - 2.6 * s, Y - 6 * s, 2.4 * s, 4 * s, 0.55);
  trait(melange('#7a6a58', '#fffbe6', Math.min(1, l)), X - 4 * s, Y + 3 * s, 0.4 * s, X - 2 * s, Y - 5 * s, 0.4 * s);
  trait(melange('#7a6a58', '#fffbe6', Math.min(1, l)), X + 4 * s, Y + 3 * s, 0.4 * s, X + 2 * s, Y - 5 * s, 0.4 * s);
  if (t > CASSE - 0.02) {
    /* il a cassé en son milieu */
    trait('#8a7a66', X - 2 * s, Y - 5 * s, 0.4 * s, X - 0.9 * s, Y - 3.4 * s, 0.3 * s);
    trait('#8a7a66', X + 2 * s, Y - 5 * s, 0.4 * s, X + 1.1 * s, Y - 6.6 * s, 0.3 * s);
  } else trait('#fffbe6', X - 2 * s, Y - 5 * s, 0.5 * s, X + 2 * s, Y - 5 * s, 0.5 * s);
  lumiere(() => halo('#ffc56a', X, Y - 2 * s, 46 * s * (0.7 + 0.3 * l), 0.9 * l, 8));
  for (const a of [...L].sort((a, b) => Math.sin(a) - Math.sin(b))) if (Math.sin(a) > 0) panneau(a, true);
  cercle(H + 1, '#d9a04a', 5);
  /* les deux faisceaux : ils sortent des deux maîtresses lentilles */
  if (l > 0.01)
    lumiere(() => {
      for (const a of [A, A + Math.PI]) {
        const dx = Math.cos(a),
          dz = Math.sin(a),
          f = l * (0.4 + 0.6 * Math.max(0, dz)),
          /* celui qui s'éloigne file jusqu'à l'horizon */
          L1 = dz < 0 ? 420 - 2600 * dz : 420,
          k = 1 / (1 - Math.min(dz * L1 * fuite, 0.86));
        const [x0, y0] = voir(dx * R, 0, dz * R),
          [x1, y1] = voir(dx * L1, 0, dz * L1);
        for (const [q, v] of [
          [1, 0.1],
          [0.66, 0.12],
          [0.34, 0.15],
        ]) {
          const e0 = 15 * s * q * (0.35 + 0.65 * Math.abs(dz)),
            e1 = (15 + L1 * 0.045) * s * q * k,
            d = Math.hypot(x1 - x0, y1 - y0) || 1,
            nx = -(y1 - y0) / d,
            ny = (x1 - x0) / d,
            ou = Math.abs(dx) ** 0.5;
          poly(
            '#ffce84',
            [
              x0 + nx * 15 * s * q,
              y0 + ny * 15 * s * q,
              x1 + nx * e1,
              y1 + ny * e1,
              x1 - nx * e1,
              y1 - ny * e1,
              x0 - nx * 15 * s * q,
              y0 - ny * 15 * s * q,
            ],
            v * f * ou + e0 * 0,
          );
        }
        /* de face, on ne voit plus un rayon : on est dedans */
        const plein = Math.max(0, dz) ** 24;
        halo('#ffe2a8', X, Y, 190 * s * plein + 1, 0.95 * l * plein, 9);
      }
    });
}

TABLEAUX.push({
  cle: 'lampe',
  nom: 'La lampe',
  duree: 13.5,
  fondu: 2.6, // le temps que met le suivant à le remplacer
  heure: [0.85, 1.25],
  dessine(t) {
    const { W } = T,
      l = filament(t),
      k = doux(t, 0, 13.5),
      h = heureDuFilm(this, t),
      X = W / 2,
      Y = 98,
      s = entre(0.92, 1.12, k),
      sombre = 1 - Math.min(1, l);
    ciel(h, HORIZON, t);
    etoiles(HORIZON, t, 0.25 + 0.75 * sombre * doux(t, CASSE, CASSE + 3));
    /* la mer, tout en bas, derrière les vitres */
    rect(h.loin, -10, HORIZON, W + 20, 40);
    for (let i = 0; i < 20; i++)
      eclat(
        h.eclat,
        hasard(i, 1) * W,
        HORIZON + 2 + hasard(i, 2) * 20,
        6 + hasard(i, 3) * 12,
        0.4,
        0.3 * Math.max(0, Math.sin(t + i * 2)),
      );
    /* les vitres de la lanterne et leurs montants, en ombre */
    const f = melange('#0c0a1c', '#5a3420', Math.min(1, l) * 0.6);
    for (const q of [-1.02, -0.62, -0.23, 0.23, 0.62, 1.02]) {
      const x = X + Math.sin(q * 1.25) * W * 0.56;
      trait(f, x, -10, 2.2, x, 210, 2.2);
      trait(melange(f, '#ffcf8a', 0.35 * Math.min(1, l)), x + (q < 0 ? 1.7 : -1.7), -10, 0.4, x + (q < 0 ? 1.7 : -1.7), 210, 0.4);
    }
    /* tout est au-dessus de l'œil : sur les côtés, plus près de nous, ces cercles de métal montent */
    const pres = y => HORIZON + (y - HORIZON) * 1.09;
    for (const y of [14, 150])
      poly(f, [-10, pres(y), X, y, W + 10, pres(y), W + 10, pres(y) + 3.4, X, y + 3, -10, pres(y) + 3.4]);
    /* le plafond de la coupole */
    poly(melange('#0a0818', '#7a3c22', Math.min(1, l) * 0.7), [
      -10,
      -20,
      W + 10,
      -20,
      W + 10,
      pres(4),
      X + 60,
      5,
      X - 60,
      5,
      -10,
      pres(4),
    ]);
    /* le socle et ses engrenages, arrêtés avec elle */
    const so = melange('#120f22', '#6a4420', Math.min(1, l) * 0.7);
    poly(so, [X - 40 * s, Y + 66 * s, X + 40 * s, Y + 66 * s, X + 34 * s, 230, X - 34 * s, 230]);
    optique(X, Y, s, t, l, { fuite: 0.0024, oeil: (HORIZON - Y) / s });
    /* un fil de fumée, longtemps après */
    if (t > CASSE)
      for (const [large, a] of [
        [1, 0.1],
        [0.5, 0.14],
      ]) {
        const g = [],
          d = [],
          haut = Math.min(120, (t - CASSE) * 13);
        for (let i = 0; i <= 26; i++) {
          const q = (i / 26) * haut,
            x = X + Math.sin(q * 0.075 - t * 0.9) * q * 0.11 + Math.sin(q * 0.03 + 1) * q * 0.06,
            e = (0.35 + q * 0.05) * large * Math.min(1, (haut - q) / 14 + 0.1);
          g.push(x - e, Y - 13 * s - q);
          d.unshift(x + e, Y - 13 * s - q);
        }
        const p = [];
        for (let i = 0; i < d.length; i += 2) p.push(d[i], d[i + 1]);
        poly('#b9cad6', [...g, ...p], a * doux(t, CASSE, CASSE + 1.4) * (1 - doux(t, 13.5, 16.5) * 0.6));
      }
    /* l'éclair du filament qui lâche */
    lumiere(() => rect('#ffe6b8', -20, -20, W + 40, 240, 0.75 * Math.exp(-(((t - CASSE + 0.1) / 0.09) ** 2))));
    rect('#04060f', -20, -20, W + 40, 240, 0.34 * doux(t, CASSE, CASSE + 0.5));
  },
});
