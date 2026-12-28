/* 7. ELLE OUVRE LES YEUX. Au-dessus d'elle. La lune a traversé la vitre et pose sur l'oreiller un rond barré d'une croix. */
import {
  T,
  TAU,
  cloche,
  doux,
  entre,
  filtre,
  halo,
  hasard,
  lumiere,
  melange,
  placer,
  poly,
  rect,
  rond,
  teinte,
} from '../dessin.js';
import { VISAGE } from '../doriane.js';
import { TABLEAUX } from '../film.js';
import { tresse } from '../objets.js';
/* l'ouverture des yeux : un premier battement qui ne tient pas, puis ils s'ouvrent, et elle cligne */
export const regard = t => {
  const a = 0.38 * cloche(t, 3.4, 4.1, 4.4, 5),
    b = doux(t, 5.9, 7.4);
  const cligne = 1 - Math.max(cloche(t, 8.55, 8.66, 8.68, 8.84), cloche(t, 10.7, 10.8, 10.82, 10.98));
  return Math.max(a, b * cligne);
};
TABLEAUX.push({
  cle: 'yeux',
  nom: 'Elle ouvre les yeux',
  duree: 12,
  fondu: 2.2, // le temps que met le suivant à le remplacer
  heure: [2, 2],
  dessine(t) {
    const { W } = T,
      X = W / 2,
      souffle = Math.sin((t * TAU) / (t < 6 ? 4.6 : 3.4)),
      k = doux(t, 0, 12.6),
      z = entre(1.02, 1.2, k),
      vers = doux(t, 9, 11.6); // elle se tourne vers la vitre
    placer(X, 100, z, -0.09 + 0.03 * k, () =>
      placer(-X, -100, 1, 0, () => {
        /* le matelas, l'oreiller */
        rect('#8fa9a8', -120, -80, W + 240, 380);
        for (let i = 0; i < 9; i++)
          poly(i % 2 ? '#86a1a1' : '#98b1af', [
            -120,
            -60 + i * 40,
            W + 120,
            -78 + i * 40,
            W + 120,
            -60 + i * 40,
            -120,
            -40 + i * 40,
          ]);
        poly('#6f8c8f', [
          X - 128,
          34,
          X - 92,
          -26,
          X + 98,
          -34,
          X + 134,
          26,
          X + 122,
          140,
          X + 70,
          172,
          X - 78,
          176,
          X - 122,
          138,
        ]);
        poly('#e8efe6', [
          X - 124,
          28,
          X - 88,
          -30,
          X + 94,
          -38,
          X + 128,
          22,
          X + 116,
          130,
          X + 66,
          160,
          X - 74,
          164,
          X - 116,
          128,
        ]);
        poly('#d3ddd6', [X - 124, 28, X - 58, 44, X - 74, 164, X - 116, 128]);
        poly('#c5d2cd', [X + 128, 22, X + 64, 40, X + 66, 160, X + 116, 130]);
        poly('#f4f7ef', [X - 88, -30, X - 20, 2, X - 58, 44, X - 124, 28]);
        poly('#dfe7df', [X + 94, -38, X + 22, 2, X + 64, 40, X + 128, 22]);
        /* le creux que fait sa tête */
        poly('#b9c7c4', [X - 58, 44, X - 20, 2, X + 22, 2, X + 64, 40, X + 58, 110, X - 56, 114], 0.8);
        /* sa natte, posée sur l'oreiller */
        tresse(
          [
            [X - 34, 116],
            [X - 46, 123],
            [X - 58, 135],
            [X - 66, 150],
            [X - 70, 172],
          ],
          9.4,
          6.4,
          6,
        );
        VISAGE(T.g, {
          x: X - 4 + vers * 5,
          y: 84 - souffle * 0.3,
          s: 0.98,
          tete: -0.1 + vers * 0.42,
          corps: 0.02,
          lever: 0.1 - vers * 0.05 + souffle * 0.006,
          yeux: regard(t),
          reg: entre(-0.6, 2.6, doux(t, 7.9, 8.8)) - vers * 0.8,
          coiffure: 'natte',
          vent: 0,
          t: 0,
        });
        /* la couverture, tirée jusque sur la poitrine */
        const y = 166 - souffle * 1.5;
        poly('#fff0d8', [
          X - 170,
          y + 16,
          X - 84,
          y - 5,
          X - 20,
          y + 3,
          X + 44,
          y - 4,
          X + 170,
          y + 12,
          X + 170,
          y + 26,
          X + 40,
          y + 9,
          X - 20,
          y + 16,
          X - 84,
          y + 9,
          X - 170,
          y + 30,
        ]);
        poly('#ff8a55', [
          X - 170,
          y + 26,
          X - 84,
          y + 7,
          X - 20,
          y + 14,
          X + 40,
          y + 7,
          X + 170,
          y + 23,
          X + 170,
          330,
          X - 170,
          330,
        ]);
        poly('#c4503f', [X - 84, y + 7, X - 20, y + 14, X - 44, 330, X - 170, 330, X - 170, y + 26]);
        poly('#ffab74', [X - 20, y + 14, X + 40, y + 7, X + 74, 330, X - 6, 330]);
        poly('#e0643f', [X + 40, y + 7, X + 170, y + 23, X + 170, 330, X + 74, 330]);
      }),
    );
    /* la nuit ; et là où passe la lune, le rond de la vitre avec sa croix. Ce n'est pas un voile : la lumière rend aux choses leur couleur. */
    const cx = X + entre(36, -4, k),
      cy = entre(64, 82, k),
      a = doux(t, 0, 3.5),
      { g } = T,
      quart = (u, v) => {
        const o = 5,
          a0 = Math.asin(o / 84),
          a1 = Math.PI / 2 - Math.asin(o / 78),
          p = [];
        for (let e = 0; e <= 16; e++) {
          const an = entre(a0, a1, e / 16),
            y = v * Math.sin(an) * 84;
          p.push(cx + u * Math.cos(an) * 80 + y * 0.12, cy + y);
        }
        p.push(cx + u * o + v * o * 0.12, cy + v * o);
        return p;
      };
    filtre(melange('#5b6e9c', '#c9d6ea', a));
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = teinte(melange('#ffffff', '#66789f', a));
    g.beginPath();
    g.rect(-40, -40, W + 80, 280);
    for (const [u, v] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const p = quart(u, v);
      g.moveTo(p[0], p[1]);
      for (let e = 2; e < p.length; e += 2) g.lineTo(p[e], p[e + 1]);
      g.closePath();
    }
    g.fill('evenodd');
    g.restore();
    lumiere(() => {
      for (let i = 0; i < 22; i++) {
        const u = cx - 80 + hasard(i, 3) * 160,
          v = ((((hasard(i, 4) * 220 - t * (1 + hasard(i, 5))) % 220) + 220) % 220) - 10;
        rond(
          '#dbe8f2',
          u + Math.sin(t * 0.3 + i) * 5,
          v,
          0.35 + hasard(i, 6) * 0.4,
          undefined,
          a * (0.2 + 0.18 * Math.sin(t * 0.7 + i * 2)),
          8,
        );
      }
    });
    /* les braises, sur le côté */
    lumiere(() => halo('#ff7a3d', W + 20, 190, 120, 0.2 * (0.9 + 0.1 * Math.sin(t * 5)), 7));
  },
});
