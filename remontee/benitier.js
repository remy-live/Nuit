/* ═════════════ LE BÉNITIER ═════════════
   Le plus vieux du jardin. Il dort, presque fermé, sur son rocher ; sa perle est une flamme éteinte. Qu'on lui donne du feu, et il s'ouvre.
   ouvert : de 0 à 1 ; feu : ce que brille sa perle. En pixels, autour de son pied. */
import { TAU, entre, halo, lumiere, melange, placer, poly, rond } from '../film/dessin.js';
import { eclaire, lueur } from '../monde/clarte.js';
import { NUIT } from '../monde/paysage.js';

const PLIS = 5;
export function benitier({ x, y, perle }, { ouvert, feu, l, t }) {
  const c = (couleur, dy = perle) =>
      eclaire(melange(couleur, '#2a2148', 0.34 * (1 - ouvert)), Math.max(lueur(l, x, y - dy), feu * 0.8)),
    /* le bord d'une valve : de gauche à droite, il ondule */
    levre = (large, haut, base) =>
      Array.from({ length: PLIS * 8 + 1 }, (_, i) => {
        const u = i / (PLIS * 8),
          a = Math.PI * (1 - u);
        return [
          Math.cos(a) * large * (1 + 0.04 * Math.cos(u * PLIS * TAU)),
          base - Math.sin(a) * haut - 1.5 * Math.cos(u * PLIS * TAU),
        ];
      }),
    souffle = 0.5 + 0.5 * Math.sin(t * 1.1);
  placer(x, y, 1, 0, () => {
    /* le rocher : une boule de corail mort, à demi ensablée */
    const dos = (l, h) =>
      Array.from({ length: 13 }, (_, i) => [Math.cos(Math.PI * (1 - i / 12)) * l, 2 - Math.sin(Math.PI * (i / 12)) ** 0.8 * h]);
    poly(c('#6d5478', 8), dos(27, 16).flat());
    poly(c('#7d6286', 12), [
      ...dos(20, 15)
        .map(([u, v]) => [u - 4, v + 0.4])
        .flat(),
      0,
      2,
    ]);
    placer(0, -perle, 1, -0.05, () => {
      const haut = entre(3.2, 21, ouvert),
        large = 23;
      /* la valve du dessus, vue par le dedans quand elle s'ouvre : ses côtes partent toutes de la charnière */
      const L = levre(large, haut, 1);
      poly(c('#8f6a96'), [...L.flat(), large * 0.7, 5, -large * 0.7, 5]);
      for (let i = 0; i < PLIS; i++) {
        const [a, b, d] = [L[i * 8 + 1], L[i * 8 + 4], L[i * 8 + 7]];
        poly(c('#b48cae'), [0, 4, a[0] * 0.95, a[1] + 1, b[0] * 0.97, b[1] + 1, d[0] * 0.95, d[1] + 1], 0.65);
      }
      /* la chair : un ruban qui fronce ; elle devient bleue quand il s'éveille */
      const chair = melange('#4d4470', '#3fb0b4', feu),
        F = (f, dy, k) =>
          Array.from({ length: 25 }, (_, i) => {
            const u = i / 24,
              a = Math.PI * (1 - u);
            return [Math.cos(a) * large * f, dy - Math.sin(a) * haut * 0.42 * k + 1.1 * Math.sin(u * 34 + t * 1.6)];
          });
      poly(c(chair), [...F(0.9, 1, 1).flat(), large * 0.8, 6, -large * 0.8, 6]);
      poly(c(melange(chair, '#d8f4dc', 0.4)), [...F(0.68, 2.2, 0.7).flat(), large * 0.6, 6, -large * 0.6, 6], 0.8);
      /* la perle */
      const r = entre(2.2, 4.4, ouvert);
      rond(feu > 0.02 ? melange('#8d86a0', '#fff2cc', feu) : c('#a79ab0'), 0, 0.4, r, r, 1, 16);
      rond(melange('#c4bccb', '#ffffff', feu), -r * 0.3, 0.4 - r * 0.35, r * 0.35, r * 0.3, 0.9, 8);
      /* la valve du dessous : la grande coupe, ses côtes et son bord en vagues */
      const B = Array.from({ length: PLIS * 8 + 1 }, (_, i) => {
        const u = i / (PLIS * 8);
        return [entre(-large - 1, large + 1, u), 3.4 + 2.2 * Math.cos(u * PLIS * TAU) - 3 * (2 * u - 1) ** 2];
      });
      poly(c('#a88aa6'), [...B.flat(), 17, 12, 9, 17, -9, 17, -17, 12]);
      for (let i = 0; i < PLIS; i++) {
        const [a, b] = [B[i * 8 + 1], B[i * 8 + 6]];
        poly(c('#c8a9bd'), [...a, ...B[i * 8 + 4], ...b, b[0] * 0.42, 16.4, a[0] * 0.42, 16.4], 0.6);
      }
      poly(c('#ead8dc'), [
        ...B.flat(),
        ...B.toReversed()
          .map(([u, v]) => [u * 0.985, v + 1.1])
          .flat(),
      ]);
    });
  });
  if (feu > 0.02)
    lumiere(() => {
      halo('#ffdfa6', x, y - perle, 34 + 5 * souffle, 0.55 * feu, 6);
      halo('#7fe0dc', x, y - perle, 96 + 12 * souffle, 0.28 * feu, 6);
    });
  /* le sable, ramené contre le rocher */
  const s = eclaire(melange(NUIT.relief, NUIT.rive, 0.12), 0.6 * lueur(l, x, y) + 0.12 * feu);
  poly(s, [
    x - 34,
    y + 1.4,
    x - 22,
    y - 1.8,
    x - 8,
    y - 3.4,
    x + 9,
    y - 2.8,
    x + 24,
    y - 1.6,
    x + 34,
    y + 1.4,
    x + 10,
    y + 3,
    x - 12,
    y + 3,
  ]);
}
