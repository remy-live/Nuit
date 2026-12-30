/* ═════════════ UNE PAROI ═════════════
   La côte vue de face, derrière elle : le même ton que le sol dont elle est le bord, en grands pans à peine différents l'un de l'autre. La lune ne prend que l'arête du haut.
   z : où elle est ; de, a : d'où à où, en mètres ; fond : jusqu'où elle descend ; crete : de quel rang elle tient sa hauteur */
import { T, borne, entre, hasard, melange, poly } from '../film/dessin.js';
import { cadreDe, deLoin, estLoin } from '../monde/loin.js';
import { NUIT, sableA } from '../monde/paysage.js';
import { relief } from '../monde/plan.js';

export function paroi(z, de, a, fond, crete = z) {
  const colonnes = [];
  for (let i = 0, x = de; x < a; i++) {
    const l = 1.6 + 3.4 * hasard(i, z);
    colonnes.push({ i, x0: x, x1: Math.min(a, x + l) });
    x += l;
  }
  /* chaque colonne : quelques blocs l'un sur l'autre ; le joint penche un peu */
  const blocs = colonnes.flatMap(({ i, x0, x1 }) => {
    const [h0, h1] = [relief(x0, crete), relief(x1, crete)],
      L = [];
    let [g, d, n] = [h0, h1, 0];
    while (Math.max(g, d) > fond) {
      const h = 2.2 + 5 * hasard(i, n + 20),
        [u, v] = [g - h, d - h * (0.86 + 0.28 * hasard(i, n + 40))];
      L.push({ p: [x0, g, x1, d, x1, v, x0, u], t: hasard(i, n + 60) - 0.5, n, haut: Math.max(g, d), x: (x0 + x1) / 2 });
      [g, d] = [u, v];
      n++;
    }
    return L;
  });
  const [g, b, d, h] = cadreDe(blocs.flatMap(q => q.p)),
    moi = {
      z,
      dessin(oe) {
        if (z - oe.z < 2 || oe.X(a, z) < -10 || oe.X(de, z) > T.W + 10) return;
        const s = oe.S(z),
          cadre = () => [[g, -h, d, -b], () => peindre(oe)];
        if (!estLoin(s) || !deLoin(moi, oe.X(0, z), oe.Y(0, z), s, Math.round((z - oe.z) / 20), cadre)) peindre(oe);
      },
    };
  function peindre(oe) {
    const dist = z - oe.z;
    const base = melange(sableA(dist), NUIT.creux, 0.1),
      P = p => p.map((v, i) => (i % 2 ? oe.Y(v, z) : oe.X(v, z)));
    for (const { p, t, n } of blocs) {
      const c = melange(melange(base, t > 0 ? NUIT.rive : NUIT.creux, Math.abs(t) * 0.2), NUIT.creux, borne(n * 0.035, 0, 0.2)),
        [x0, g, x1, d, , v, , u] = p;
      poly(c, P(p));
      /* l'arête : la lune en haut, un simple jour entre deux blocs */
      if (n) poly(melange(c, NUIT.creux, 0.3), P([x0, g, x1, d, x1, d - 0.05, x0, g - 0.05]));
      else poly(melange(c, NUIT.rive, 0.3), P([x0, g, x1, d, entre(x0, x1, 0.96), d - 0.28, entre(x0, x1, 0.05), g - 0.2]));
      poly(melange(c, NUIT.creux, 0.22), P([x1 - 0.05, d, x1, d, x1, v, x1 - 0.09, v]));
      if (t > 0.2)
        poly(
          melange(c, NUIT.rive, 0.07),
          P([x0, g, entre(x0, x1, 0.45), entre(g, d, 0.45), entre(x0, x1, 0.3), entre(u, v, 0.3), x0, u]),
        );
    }
  }
  return moi;
}
