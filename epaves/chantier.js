/* ═════════════ POUR PEINDRE UN NAVIRE ═════════════
   Tout se dit en mètres. Ici, de quoi passer à l'image : px, py, des mètres du lieu à ses pixels. */
import { entre, poly, trait } from '../film/dessin.js';

export function chantier({ px, py }) {
  const points = L => L.flatMap(([u, v]) => [px(u), py(v)]);
  return {
    points,
    /* la même chose, quand les mètres se suivent sans être par deux */
    plats: p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    /* des formes, [couleur, points, opacité] : calculées une fois, peintes à chaque image */
    prets: L => L.map(([c, p, a]) => [c, points(p), a]),
    peindre(L) {
      for (const [c, p, a] of L) poly(c, p, a);
    },
    /* un cordage qui pend, d'un point à l'autre, en mètres */
    pendre(a, b, mou, w, c = '#8a7768') {
      let p = a;
      for (let i = 1; i <= 14; i++) {
        const k = i / 14,
          q = [entre(a[0], b[0], k), entre(a[1], b[1], k) - mou * 4 * k * (1 - k)];
        trait(c, px(p[0]), py(p[1]), w, px(q[0]), py(q[1]), w);
        p = q;
      }
    },
    /* une chaîne tendue, en pixels : un maillon de face, un de profil */
    chaine(x, y, X, Y) {
      const n = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / 3.4));
      for (let i = 0; i < n; i++) {
        const [a, b] = [(i + 0.12) / n, (i + 0.88) / n],
          [c, w] = i % 2 ? ['#8d8894', 0.45] : ['#6a6678', 0.7];
        trait(c, entre(x, X, a), entre(y, Y, a), w, entre(x, X, b), entre(y, Y, b), w);
      }
    },
  };
}
