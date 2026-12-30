/* ═════════════ LE CANOT ═════════════
   Une vraie barque de pêche, ronde dans les trois dimensions : elle tourne autour de sa quille. Pendue par le nez, elle nous montre son dedans et un peu d'un flanc ; couchée, sur l'eau ou sur la pierre, sa quille passe dessous, et on la voit de profil.
   Ce qu'on voit est ce que le moteur connaît : la forme où Doriane marche est taillée dans le dessin.
   u : en travers ; v : le long, de l'étrave (0) au tableau arrière (1) ; roulis : de quel côté est la quille, de -1 à 1. */
import { T, borne, entre, placer, poly, trait } from '../film/dessin.js';
import { eclaire, lueur } from '../monde/clarte.js';

const LONG = 64,
  CREUX = 15, // du plat-bord à la quille
  PENDU = 0.37,
  Y = v => (v - 0.5) * LONG,
  demiLarge = v => 9.4 * Math.sin(Math.min(1, v * 1.5) * 1.5708) ** 0.72 * (1 - 0.3 * Math.max(0, v - 0.55) ** 1.4 * 2.6),
  fond = v => CREUX * Math.sin(Math.min(1, 0.12 + v * 2.1) * 1.5708) ** 0.7 * (1 - 0.16 * v), // l'étrave est taillée, l'arrière plus haut que le milieu
  tonture = v => 3.2 * (1 - v) ** 2.6 + 1.3 * v ** 4; // les deux bouts du plat-bord se relèvent
/* où passe chaque ligne de la barque, tournée comme elle l'est : G(k), D(k) : les deux plats-bords, à k du milieu ; F(k) : la coque, de là à la quille */
function lignes(roulis) {
  const s = Math.sign(roulis) || 1,
    r = Math.abs(roulis),
    ouvert = Math.max(0.13, Math.sqrt(1 - r * r)), // ce qu'on voit du dedans
    axe = v => -roulis * (5 + tonture(v)),
    G = k => v => axe(v) - s * demiLarge(v) * ouvert * k,
    D = k => v => axe(v) + s * demiLarge(v) * ouvert * k,
    F = k => v => D(1)(v) + s * fond(v) * r * k;
  return { s, r, ouvert, axe, G, D, F };
}
/* l'enveloppe du dessin, sans la tonture : on marche sur le plat-bord, entre ses deux bouts relevés */
function silhouette(roulis) {
  const { G, D, F } = lignes(roulis),
    P = [0, 0.14, 0.34, 0.66, 1]
      .flatMap(v => [G(1), D(1), F(1)].map(f => [f(v) + roulis * tonture(v), Y(v)]))
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    cote = L => {
      const H = [];
      for (const p of L) {
        while (H.length > 1) {
          const [a, b] = H.slice(-2);
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0.4) break;
          H.pop();
        }
        H.push(p);
      }
      return H.slice(0, -1);
    };
  return [...cote(P), ...cote(P.toReversed())];
}
export const canot = (x, y) => ({
  k: 'canot',
  x,
  y,
  d: 0.5,
  mat: 'bois',
  contour: silhouette(PENDU),
  anneaux: [[0, -30]],
  roulis: PENDU,
  taille: PENDU,
});

/* couchée, elle roule sur sa quille ; relevée, elle nous montre de nouveau son dedans. Sa forme suit, par petites touches. */
export function rouler(m, b, dt) {
  const penche = Math.sin(b.a),
    but = Math.abs(penche) < PENDU ? PENDU * (Math.sign(b.roulis) || 1) : borne(penche * 1.2, -1, 1);
  b.roulis += (but - b.roulis) * (1 - Math.exp(-dt * 4));
  if (Math.abs(b.roulis - b.taille) > 0.08 || (Math.abs(but - b.roulis) < 0.004 && b.taille !== but)) {
    b.taille = Math.abs(but - b.roulis) < 0.004 ? but : b.roulis;
    m.reforme(b, silhouette(b.taille));
  }
}

export const peindre = lampe => (g, b) => {
  const avant = T.g,
    [c1, s1] = [Math.cos(b.a), Math.sin(b.a)],
    { s, r, ouvert, axe, G, D, F } = lignes(b.roulis),
    /* une couleur, à la lumière de l'endroit où elle est posée */
    C = (q, u, v) => {
      const y = Y(v);
      return eclaire(q, lueur(lampe, b.x + u * c1 - y * s1, b.y + u * s1 + y * c1));
    },
    N = 14,
    /* une bande qui suit la barque, entre deux lignes, de v0 à v1 */
    bande = (q, f0, f1, v0 = 0, v1 = 1) => {
      const [p, z] = [[], []];
      for (let i = 0; i <= N; i++) {
        const v = entre(v0, v1, i / N);
        p.push(f0(v), Y(v));
        z.unshift(f1(v), Y(v));
      }
      const w = (v0 + v1) / 2;
      poly(C(q, (f0(w) + f1(w)) / 2, w), [...p, ...z]);
    };
  T.g = g;
  placer(b.x, b.y, 1, b.a, () => {
    /* le flanc : quatre virures, la première peinte en clair, la dernière au goudron */
    ['#e2cfae', '#b4523f', '#9c4438', '#3a2438'].forEach((q, i) => bande(q, F(i / 4), F((i + 1) / 4 + 0.02)));
    for (let i = 1; i < 4; i++) bande('#1c1226', F(i / 4 - 0.02), F(i / 4 + 0.03), 0.04, 0.97);
    /* le dedans : le bordé dans l'ombre, puis le plancher */
    bande('#3a2632', G(1), D(1));
    if (ouvert > 0.3) {
      bande('#5e4038', G(0.96), G(0.42), 0.05, 0.99);
      bande('#4a323a', D(0.42), D(0.96), 0.05, 0.99);
      for (const [k, q] of [
        [0.42, '#7a5742'],
        [0.14, '#6c4b3c'],
        [-0.14, '#7a5742'],
      ])
        bande(q, G(k), G(k - 0.26), 0.16, 0.97);
      /* les membrures, qui remontent de chaque côté */
      for (const v of [0.18, 0.3, 0.52, 0.64, 0.86])
        for (const f of [G, D]) {
          const [a, z] = [f(0.44)(v), f(0.97)(v)];
          trait(C('#96694c', z, v), a, Y(v) + 0.6, 0.7, z, Y(v) - 0.6, 0.6);
        }
    }
    /* trois bancs, leur tranche et leur ombre */
    for (const v of [0.24, 0.44, 0.75]) {
      const [a, z] = [G(0.97)(v), D(0.97)(v)],
        y = Y(v);
      poly(C('#2a1a28', 0, v), [a, y + 4, z, y + 3.4, z, y + 6, a, y + 6.6]);
      poly(C('#c08a5c', 0, v), [a, y, z, y - 0.6, z, y + 3, a, y + 3.6]);
      poly(C('#8a5c42', 0, v), [a, y + 3.6, z, y + 3, z, y + 4, a, y + 4.6]);
    }
    /* un aviron, couché sur les bancs */
    if (ouvert > 0.3) {
      const x = axe(0.5) - s * 1.8 * ouvert;
      trait(C('#d8b07c', x, 0.5), x - 1.4, Y(0.2), 0.65, x + 1.4, Y(0.78), 0.75);
      const p = x + 1.6;
      poly(C('#e6c492', p, 0.86), [
        p - 0.8,
        Y(0.77),
        p + 0.6,
        Y(0.77),
        p + 2.6 * ouvert,
        Y(0.84),
        p + 2.4 * ouvert,
        Y(0.955),
        p - 0.4,
        Y(0.96),
        p - 1.4,
        Y(0.85),
      ]);
    }
    /* le tableau arrière, et la place du gouvernail */
    const [a, z, q] = [G(1)(1), D(1)(1), F(1)(1)];
    poly(C('#8d4238', 0, 1), [a, Y(1) - 2.6, z, Y(1) - 2.8, q, Y(1) - 1.4, q - s * 1.4, Y(1), a + s * 1.6 * ouvert, Y(1)]);
    poly(C('#e2cfae', 0, 1), [a, Y(1) - 2.6, z, Y(1) - 2.8, z, Y(1) - 1.2, a, Y(1) - 1]);
    /* le plat-bord, d'un trait qui fait le tour ; deux tolets de fer */
    const large = 0.9 / Math.max(0.5, ouvert * 9.4); // il garde son épaisseur, même vu par la tranche
    bande('#e8c79a', G(1 + large * 0.6), G(1 - large), 0.015, 0.985);
    bande('#d2a878', D(1 - large), D(1 + large * 0.8), 0.015, 0.985);
    for (const f of [G(1), D(1)]) trait(C('#2b3550', 0, 0.6), f(0.6), Y(0.585), 0.7, f(0.6), Y(0.62), 0.7);
    /* l'étrave, ferrée, et l'anneau où passe la corde */
    const x = axe(0.02),
      k = entre(1, 0.6, r);
    poly(C('#d2a878', x, 0), [
      x - 1.7 * k,
      Y(0.07),
      x - 0.7 * k,
      Y(-0.012),
      x + k,
      Y(-0.012),
      x + 2.6 * k,
      Y(0.075),
      x + 0.4,
      Y(0.05),
    ]);
  });
  T.g = avant;
};
