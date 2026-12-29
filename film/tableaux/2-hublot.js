/* 2. CONTRE LA PIERRE. Le même phare, de tout près : la mer lui vient au milieu du hublot, et il y a une lumière dedans. On avance jusqu'à toucher le verre. */
import { MER, PHARE, demiPhare } from '../../monde/plan.js';
import { ciel, nuages } from '../ciel.js';
import { T, TAU, borne, dans, doux, eclat, entre, halo, hasard, lumiere, melange, placer, poly, rect, rond } from '../dessin.js';
import { TABLEAUX, heureDuFilm } from '../film.js';
import { anneau, cire, echelle, poele } from '../objets.js';
import { azimut, phare } from '../phare.js';
import { passage } from './3-chambre.js';
TABLEAUX.push({
  cle: 'hublot',
  nom: 'Le hublot',
  duree: 13,
  fondu: 1.8, // le temps que met le suivant à le remplacer
  heure: [0.6, 0.7],
  dessine(t) {
    const { W } = T,
      h = heureDuFilm(this, t),
      k = doux(t, 0.5, 13.4),
      z = entre(1, 5.5, k ** 1.6),
      X = W * 0.5,
      Y = 100,
      R = 15,
      /* la mer monte et descend contre le mur, elle couvre le bas de la vitre */
      niv = u =>
        Y + 1.6 + Math.sin(t * 0.8 + u * 0.016) * 2.4 + Math.sin(t * 1.27 - u * 0.034) * 1.2 + Math.sin(u * 0.09 + t * 1.6) * 0.5;
    const passe =
      Math.max(0, Math.cos(azimut(t + 30) * 2 + 0.6)) ** 6; /* le faisceau, là-haut, éclaire l'embrun et le haut du mur */
    /* un mètre, dans ce tableau ; le phare est posé pour que son hublot tombe au milieu de l'image */
    const M = R / 0.8,
      [hx, hy] = PHARE.hublot,
      ici = { S: () => M, X: () => X - hx * M, Y: () => Y - hy * M, z: 0 };
    /* le ciel et le large ne grossissent pas quand on avance */
    const loin = Y + 1.6 * z;
    ciel(h, loin, t);
    nuages(h, loin, t, 0.8);
    rect(h.loin, -20, loin, W + 40, 200);
    rect(melange(h.loin, h.pres, 0.5), -20, loin + 9 * z, W + 40, 200);
    placer(X, Y, z, 0, () =>
      placer(-X, -Y, 1, 0, () => {
        phare(ici, 0, 0, { h, t, nuit: 0.1, allume: 1, hublot: 1 });
        lumiere(() => poly('#ffcf96', [X - 90, Y - 72, X + 90, Y - 72, X + 100, Y - 20, X - 100, Y - 20], 0.12 * passe));
        /* la ligne des marées, sur le mur : la pierre noire, les algues, les coquilles */
        const MUR = [-1, 1].flatMap(s => {
          const p = [
            X - hx * M + s * demiPhare(PHARE.pied) * M,
            Y - (hy - PHARE.pied) * M,
            X - hx * M + s * demiPhare(-8.9) * M,
            Y - (hy + 8.9) * M,
          ];
          return s < 0 ? p : [p[2], p[3], p[0], p[1]];
        });
        dans(MUR, () => {
          const ma = [];
          for (let i = 0; i <= 40; i++) ma.push(-20 + (i / 40) * (W + 40), Y - 13 + Math.sin(i * 1.9) * 1.4 + hasard(i, 5) * 2);
          poly('#1f1530', [...ma, W + 20, 260, -20, 260], 0.62);
          for (let i = 0; i < 70; i++) {
            const u = hasard(i, 61) * W,
              v = Y - 9 + hasard(i, 62) * 26,
              s = 0.6 + hasard(i, 63) * 1.1;
            if (Math.hypot(u - X, v - Y) < R + 16) continue;
            poly(hasard(i, 64) < 0.5 ? '#b89aa0' : '#8a7288', [
              u - s,
              v + s * 0.7,
              u - s * 0.4,
              v - s * 0.6,
              u + s * 0.4,
              v - s * 0.6,
              u + s,
              v + s * 0.7,
            ]);
          }
        });
        rond('#170d24', X, Y, R + 5.4);
        anneau(a => melange('#4a2e30', '#e0a659', Math.max(0, Math.sin(a - 2.4) * 0.5 + 0.5) ** 1.3), X, Y, R - 0.05, R + 3, 90);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + 0.196;
          rond('#2a1a22', X + Math.cos(a) * (R + 1.5), Y + Math.sin(a) * (R + 1.5), 0.55, 0.55, 1, 8);
          rond('#ffd98c', X + Math.cos(a) * (R + 1.5) - 0.1, Y + Math.sin(a) * (R + 1.5) - 0.14, 0.32, 0.32, 1, 8);
        }
        /* dedans : la chambre, tout au fond, vue à l'envers. L'échelle dans la lumière de la trappe, le poêle, le ciré. */
        const v = [];
        for (let i = 0; i < 90; i++) v.push(X + Math.cos((i / 90) * TAU) * R, Y + Math.sin((i / 90) * TAU) * R);
        dans(v, () => {
          rect('#0c1f2e', X - R, Y - R, R * 2, R * 2);
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 8; j++)
              rect(melange('#12303f', '#0e2636', hasard(i, j + 70)), X - 16 + j * 4.2 + (i % 2) * 2, Y - 13 + i * 4.1, 3.9, 3.8);
          poly('#08151f', [X - R, Y + 7.5, X + R, Y + 7.5, X + R, Y + R, X - R, Y + R]);
          const l = passage(t + 30);
          poly('#ffd98a', [X + 5, Y - 16, X + 9.4, Y - 16, X + 9, Y - 11.4, X + 5.4, Y - 11.4], l);
          lumiere(() => {
            poly('#ffb35a', [X + 5.4, Y - 11.4, X + 9, Y - 11.4, X + 11, Y + 8, X + 3.4, Y + 8], 0.34 * l);
            halo('#ff8a45', X - 8, Y + 4.4, 9, 0.7 + 0.06 * Math.sin(t * 7), 6);
          });
          placer(X + 6.1, Y - 16, 0.13, 0, () => echelle(0, 14, 0, 182, '#d79a62', '#5c4430', 9));
          placer(X - 8, Y + 7.8, 0.17, 0, () => poele(0, 0, 1, ['#071826', '#16364a', '#3a6168'], t, { tuyau: -160 }));
          placer(X + 1.6, Y - 2.5, 0.14, 0, () => cire(0, 0, 1));
          /* le verre : le soir dessus, en reflet */
          lumiere(() => {
            poly('#ff9a6a', [X - 14, Y - 6, X - 6, Y - 15, X - 1, Y - 15, X - 13, Y + 4], 0.16);
            poly('#ffb98a', [X + 3, Y - 15, X + 5, Y - 14.6, X - 9, Y + 9, X - 11, Y + 7.4], 0.09);
          });
        });
        for (const [u, w, a, b] of [
          [X - 0.9, Y - R, 1.8, R * 2],
          [X - R, Y - 0.9, R * 2, 1.8],
        ]) {
          rect('#3a2430', u, w, a, b);
          rect('#d29a55', u, w, b > a ? 0.6 : a, b > a ? b : 0.6);
        }
        rond('#8c6530', X, Y, 2.3);
        rond('#ffd98c', X - 0.25, Y - 0.25, 1.3);
        /* l'eau contre le mur : on voit la pierre dessous, puis plus rien */
        const s = d => {
          const p = [];
          for (let i = 0; i <= 60; i++) {
            const u = -20 + (i / 60) * (W + 40);
            p.push(u, niv(u) + d);
          }
          return p;
        };
        const bas = [W + 20, 280, -20, 280];
        poly('#2b1c44', [...s(0), ...bas], 0.6);
        poly('#1f1438', [...s(9), ...bas], 0.5);
        poly('#160e2c', [...s(24), ...bas], 0.7);
        const cr = s(0),
          cb = s(1.1);
        const r = [];
        for (let i = cb.length - 2; i >= 0; i -= 2) r.push(cb[i], cb[i + 1]);
        poly('#e9a78c', [...cr, ...r], 0.75);
        lumiere(() => {
          halo('#ff9d55', X, niv(X) + 16, 17, 0.32, 5, 1.7);
          for (let i = 0; i < 22; i++) {
            const u = X + (hasard(i, 21) - 0.5) * W * 0.9,
              w = niv(u) + 4 + hasard(i, 22) * 60,
              q = Math.sin(t * (0.8 + hasard(i, 23)) + i * 2);
            eclat(Math.abs(u - X) < 20 ? '#ffb974' : '#c97a86', u, w, 5 + hasard(i, 24) * 10, 0.5, 0.35 * Math.max(0, q));
          }
        });
      }),
    );
  },
});
